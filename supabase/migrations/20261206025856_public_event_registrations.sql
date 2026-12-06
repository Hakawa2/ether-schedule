create table admin_private.event_registrations (
  id uuid primary key default gen_random_uuid(),
  stage_id uuid not null references public.event_stages(id) on delete restrict,
  nick text not null check (length(nick) between 1 and 40),
  nick_key text generated always as (lower(nick)) stored,
  email text not null check (length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  created_at timestamptz not null default clock_timestamp(),
  cancel_attempt_at timestamptz,
  cancel_attempts integer not null default 0,
  unique (stage_id, nick_key)
);
create index event_registrations_stage_order_idx
on admin_private.event_registrations (stage_id, created_at, id);

alter table admin_private.event_registrations enable row level security;
revoke all on admin_private.event_registrations from public, anon, authenticated;

create function public.public_event_page(
  store_slug text default null, show_past boolean default false, page_number integer default 0
)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare events jsonb;
begin
  if page_number is null or page_number < 0 or show_past is null then
    raise exception 'Invalid agenda page' using errcode = '22023';
  end if;
  select coalesce(jsonb_agg(to_jsonb(e)
    order by case when show_past then e.starts_at end desc, e.starts_at asc, e.id), '[]')
  into events from (
    select stage.id, stage.number, stage.title, stage.description, stage.price_cents, stage.prizes,
      stage.starts_on, stage.starts_time, stage.starts_at, shop.name as store_name, shop.slug as store_slug,
      not show_past as open
    from public.event_stages stage
    join public.event_series series on series.id = stage.series_id
    join public.stores shop on shop.id = series.store_id
    where shop.published and (store_slug is null or shop.slug = store_slug)
      and ((stage.starts_at <= statement_timestamp()) = show_past)
    order by case when show_past then stage.starts_at end desc, stage.starts_at asc, stage.id
    limit 25 offset (page_number::bigint * 24)
  ) e;
  return jsonb_build_object('stages', events - 24, 'has_more', jsonb_array_length(events) > 24);
end;
$$;

create function public.public_stage_participants(event_id uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'open', stage.starts_at > statement_timestamp(),
    'nicks', coalesce((
      select jsonb_agg(r.nick order by r.created_at, r.id)
      from admin_private.event_registrations r where r.stage_id = stage.id
    ), '[]')
  )
  from public.event_stages stage
  join public.event_series series on series.id = stage.series_id
  join public.stores shop on shop.id = series.store_id
  where stage.id = event_id and shop.published
$$;

create function admin_private.lock_registration_stage(event_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare start_at timestamptz;
begin
  select stage.starts_at into start_at
  from public.event_stages stage
  join public.event_series series on series.id = stage.series_id
  join public.stores shop on shop.id = series.store_id
  where stage.id = event_id and shop.published
  for share of shop, stage;
  return coalesce(start_at > clock_timestamp(), false);
end;
$$;

create function public.public_register_for_stage(event_id uuid, player_nick text, player_email text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  nickname text := btrim(player_nick);
  email_key text := lower(btrim(player_email));
  registration_id uuid;
begin
  if nickname is null or length(nickname) not between 1 and 40 or nickname ~ '[[:cntrl:]]'
    or email_key is null or length(email_key) > 254 or email_key !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then return 'invalid'; end if;
  if not admin_private.lock_registration_stage(event_id) then return 'closed'; end if;

  insert into admin_private.event_registrations (stage_id, nick, email)
  values (event_id, nickname, email_key)
  on conflict (stage_id, nick_key) do nothing
  returning id into registration_id;
  -- A duplicate nick has one response regardless of the submitted email.
  if registration_id is not null then return 'registered'; end if;
  return 'nick_taken';
end;
$$;

create function public.public_cancel_stage_registration(event_id uuid, player_nick text, player_email text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  nickname text := lower(btrim(player_nick));
  email_key text := lower(btrim(player_email));
  registration admin_private.event_registrations;
  attempt_time timestamptz;
begin
  if nickname is null or length(nickname) not between 1 and 40 or nickname ~ '[[:cntrl:]]'
    or email_key is null or length(email_key) > 254 or email_key !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then return 'unmatched'; end if;
  if not admin_private.lock_registration_stage(event_id) then return 'closed'; end if;

  select * into registration from admin_private.event_registrations
  where stage_id = event_id and nick_key = nickname for update;
  if not found then return 'unmatched'; end if;
  attempt_time := clock_timestamp();
  if registration.cancel_attempt_at is null or registration.cancel_attempt_at <= attempt_time - interval '15 minutes' then
    registration.cancel_attempt_at := attempt_time;
    registration.cancel_attempts := 0;
  end if;
  if registration.cancel_attempts >= 8 then return 'limited'; end if;

  if registration.email <> email_key then
    update admin_private.event_registrations
    set cancel_attempt_at = registration.cancel_attempt_at, cancel_attempts = registration.cancel_attempts + 1
    where id = registration.id;
    return 'unmatched';
  end if;

  delete from admin_private.event_registrations where id = registration.id;
  return 'cancelled';
end;
$$;

revoke execute on function admin_private.lock_registration_stage(uuid) from public, anon, authenticated;
revoke execute on function public.public_event_page(text, boolean, integer), public.public_stage_participants(uuid),
  public.public_register_for_stage(uuid, text, text), public.public_cancel_stage_registration(uuid, text, text) from public;
grant execute on function public.public_event_page(text, boolean, integer), public.public_stage_participants(uuid),
  public.public_register_for_stage(uuid, text, text), public.public_cancel_stage_registration(uuid, text, text) to anon, authenticated;
