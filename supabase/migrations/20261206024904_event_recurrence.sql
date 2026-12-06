create table public.event_series (
  id uuid primary key,
  store_id uuid not null references public.stores(id) on delete restrict,
  title text not null check (length(btrim(title)) between 1 and 120),
  cadence_days integer not null check (cadence_days in (7, 14)),
  first_on date not null,
  starts_time time(0) not null check (starts_time < time '24:00'),
  description text not null default '' check (length(description) <= 4000),
  price_cents integer not null default 0 check (price_cents between 0 and 999999999),
  prizes text not null default '' check (length(prizes) <= 4000),
  anchor_on date not null,
  anchor_number integer not null default 1 check (anchor_number >= 1),
  revision integer not null default 0
);
create index event_series_store_idx on public.event_series (store_id);

create table public.event_stages (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.event_series(id) on delete restrict,
  number integer not null check (number >= 1),
  starts_on date not null,
  starts_time time(0) not null,
  starts_at timestamptz generated always as ((starts_on + starts_time) at time zone 'America/Sao_Paulo') stored,
  title text not null,
  description text not null,
  price_cents integer not null,
  prizes text not null,
  unique (series_id, number)
);
create index event_stages_starts_at_idx on public.event_stages (starts_at desc);

alter table public.event_series enable row level security;
alter table public.event_stages enable row level security;
revoke all on public.event_series, public.event_stages from public, anon, authenticated;

create function admin_private.sync_event_stages(event_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  series public.event_series;
  last_number integer;
  earliest_upcoming integer;
  current_local timestamp := statement_timestamp() at time zone 'America/Sao_Paulo';
  elapsed_days integer;
  next_number integer;
begin
  select * into series from public.event_series where id = event_id for update;
  if not found then return; end if;

  select coalesce(max(number), 0), min(number) filter (where starts_at > statement_timestamp())
  into last_number, earliest_upcoming
  from public.event_stages where series_id = event_id;

  elapsed_days := current_local::date - series.anchor_on;
  next_number := series.anchor_number;
  if elapsed_days >= 0 then
    next_number := next_number + elapsed_days / series.cadence_days;
    if elapsed_days % series.cadence_days <> 0 or current_local::time >= series.starts_time then
      next_number := next_number + 1;
    end if;
  end if;

  next_number := least(next_number, earliest_upcoming);

  insert into public.event_stages (series_id, number, starts_on, starts_time, title, description, price_cents, prizes)
  select series.id, occurrence, series.anchor_on + ((occurrence - series.anchor_number) * series.cadence_days),
    series.starts_time, series.title, series.description, series.price_cents, series.prizes
  from generate_series(last_number + 1, next_number + 7) occurrence
  on conflict (series_id, number) do nothing;
end;
$$;

create function admin_private.fill_event_calendar()
returns void language plpgsql security definer set search_path = ''
as $$
declare event_id uuid;
begin
  for event_id in
    select id from public.event_series order by id for update skip locked
  loop
    perform admin_private.sync_event_stages(event_id);
  end loop;
end;
$$;

create function admin_private.lock_completed_event_store()
returns uuid language plpgsql security definer set search_path = ''
as $$
declare shop uuid;
begin
  if admin_private.representative_ready() then
    select id into shop from public.stores
    where representative_id = (select auth.uid()) and completed
    for share;
  end if;
  if shop is null then raise exception 'Completed store required' using errcode = '42501'; end if;
  return shop;
end;
$$;

create function public.admin_save_event_series(event_id uuid, expected_revision integer, details jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  shop uuid := admin_private.lock_completed_event_store();
  edit public.event_series;
  saved public.event_series;
  first_upcoming public.event_stages;
  schedule_changed boolean;
begin
  select btrim(title), cadence_days, first_on, starts_time,
    coalesce(btrim(description), ''), coalesce(price_cents, 0), coalesce(btrim(prizes), '')
  into edit.title, edit.cadence_days, edit.first_on, edit.starts_time, edit.description, edit.price_cents, edit.prizes
  from jsonb_to_record(details) as d(title text, cadence_days integer, first_on date, starts_time time,
    description text, price_cents integer, prizes text);

  select * into saved from public.event_series where id = event_id for update;
  if not found and expected_revision is null then
    if edit.first_on is null or edit.starts_time is null
      or (edit.first_on + edit.starts_time) at time zone 'America/Sao_Paulo' <= statement_timestamp()
    then raise exception 'Future start required' using errcode = '22023'; end if;

    insert into public.event_series (id, store_id, title, cadence_days, first_on, starts_time, description,
      price_cents, prizes, anchor_on)
    values (event_id, shop, edit.title, edit.cadence_days, edit.first_on, edit.starts_time,
      edit.description, edit.price_cents, edit.prizes, edit.first_on)
    on conflict (id) do nothing;
    if found then
      perform admin_private.sync_event_stages(event_id);
      return event_id;
    end if;
    select * into saved from public.event_series where id = event_id for update;
  end if;

  if saved.store_id is distinct from shop then raise exception 'Forbidden series' using errcode = '42501'; end if;
  if expected_revision is null and (
    saved.title, saved.cadence_days, saved.first_on, saved.starts_time, saved.description, saved.price_cents, saved.prizes
  ) is not distinct from (
    edit.title, edit.cadence_days, edit.first_on, edit.starts_time, edit.description, edit.price_cents, edit.prizes
  ) then return event_id; end if;
  if saved.revision is distinct from expected_revision then raise exception 'Stale revision' using errcode = '40001'; end if;

  perform admin_private.sync_event_stages(event_id);
  schedule_changed := (saved.cadence_days, saved.first_on, saved.starts_time) is distinct from
    (edit.cadence_days, edit.first_on, edit.starts_time);
  edit.anchor_on := saved.anchor_on;
  edit.anchor_number := saved.anchor_number;
  if schedule_changed then
    select * into first_upcoming from public.event_stages
    where series_id = event_id and starts_at > statement_timestamp() order by number limit 1;
    edit.anchor_number := first_upcoming.number;
    edit.anchor_on := case when saved.first_on is distinct from edit.first_on then edit.first_on
                      else first_upcoming.starts_on end;
    if edit.anchor_on is null or edit.starts_time is null
      or (edit.anchor_on + edit.starts_time) at time zone 'America/Sao_Paulo' <= statement_timestamp()
    then raise exception 'Future start required' using errcode = '22023'; end if;
  end if;

  update public.event_series set title = edit.title, cadence_days = edit.cadence_days, first_on = edit.first_on,
    starts_time = edit.starts_time, description = edit.description, price_cents = edit.price_cents, prizes = edit.prizes,
    anchor_on = edit.anchor_on, anchor_number = edit.anchor_number, revision = revision + 1 where id = event_id;
  update public.event_stages set title = edit.title, description = edit.description,
    price_cents = edit.price_cents, prizes = edit.prizes,
    starts_on = case when schedule_changed then edit.anchor_on + (number - edit.anchor_number) * edit.cadence_days else starts_on end,
    starts_time = case when schedule_changed then edit.starts_time else starts_time end
  where series_id = event_id and starts_at > statement_timestamp();
  perform admin_private.sync_event_stages(event_id);
  return event_id;
end;
$$;

create function public.admin_reschedule_event_stage(stage_id uuid, expected_revision integer, new_date date)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  shop uuid := admin_private.lock_completed_event_store();
  saved public.event_series;
  stage public.event_stages;
  new_start timestamptz;
begin
  select s.* into saved from public.event_series s join public.event_stages e on e.series_id = s.id
  where e.id = stage_id and s.store_id = shop for update of s;
  if not found then raise exception 'Forbidden stage' using errcode = '42501'; end if;
  if saved.revision is distinct from expected_revision then raise exception 'Stale revision' using errcode = '40001'; end if;

  select * into stage from public.event_stages where id = stage_id;
  new_start := (new_date + stage.starts_time) at time zone 'America/Sao_Paulo';
  if new_start is null or new_start <= statement_timestamp() or stage.starts_at <= statement_timestamp()
    or exists (select 1 from public.event_stages
      where series_id = saved.id and number < stage.number and starts_at >= new_start)
  then raise exception 'Invalid stage date' using errcode = '22023'; end if;

  if stage.starts_on <> new_date then
    update public.event_series set anchor_on = new_date, anchor_number = stage.number, revision = revision + 1
    where id = saved.id;
    update public.event_stages set starts_on = new_date + (number - stage.number) * saved.cadence_days
    where series_id = saved.id and number >= stage.number;
    perform admin_private.sync_event_stages(saved.id);
  end if;
  return stage_id;
end;
$$;

create function public.admin_event_calendar(filter_store uuid default null, page_number integer default 0)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  master boolean;
  own_shop uuid;
  current_time_key timestamptz := statement_timestamp();
  listing jsonb;
begin
  select role = 'master' into master from public.admin_profiles where user_id = (select auth.uid());
  if master is null or not admin_private.representative_ready() then
    raise exception 'Forbidden calendar' using errcode = '42501';
  end if;

  select id into own_shop from public.stores where representative_id = (select auth.uid()) and completed;
  if page_number is null or page_number < 0 then raise exception 'Invalid page' using errcode = '22023'; end if;

  select coalesce(jsonb_agg(to_jsonb(rows)), '[]') into listing from (
    select e.*, st.id as store_id, st.name as store_name, s.revision as series_revision,
      case when e.starts_at > current_time_key then 'scheduled' else 'past' end as status
    from public.event_stages e join public.event_series s on s.id = e.series_id join public.stores st on st.id = s.store_id
    where (master or s.store_id = own_shop) and (filter_store is null or s.store_id = filter_store)
    order by (e.starts_at <= current_time_key),
      case when e.starts_at > current_time_key then e.starts_at end asc,
      e.starts_at desc, e.id
    limit 41 offset (page_number::bigint * 40)
  ) rows;

  return jsonb_build_object(
    'stages', listing - 40,
    'has_more', jsonb_array_length(listing) > 40,
    'series', (select coalesce(jsonb_agg(to_jsonb(s) order by s.title, s.id), '[]') from public.event_series s where store_id = own_shop),
    'stores', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name) order by name, id), '[]')
               from public.stores where master or id = own_shop)
  );
end;
$$;

revoke execute on function admin_private.sync_event_stages(uuid), admin_private.fill_event_calendar(),
  admin_private.lock_completed_event_store() from public, anon, authenticated;
revoke execute on function public.admin_save_event_series(uuid, integer, jsonb),
  public.admin_reschedule_event_stage(uuid, integer, date), public.admin_event_calendar(uuid, integer) from public, anon;
grant execute on function public.admin_save_event_series(uuid, integer, jsonb),
  public.admin_reschedule_event_stage(uuid, integer, date), public.admin_event_calendar(uuid, integer) to authenticated;
