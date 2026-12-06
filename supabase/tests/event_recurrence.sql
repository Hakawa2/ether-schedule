-- Run in an isolated database with the application migrations.
begin;

do $$
declare
  rep uuid := gen_random_uuid();
  master uuid := gen_random_uuid();
  incomplete uuid := gen_random_uuid();
  shop uuid := gen_random_uuid();
  master_shop uuid := gen_random_uuid();
  series uuid := gen_random_uuid();
  weekly uuid := gen_random_uuid();
  master_series uuid := gen_random_uuid();
  anchor date := (date_trunc('year', (statement_timestamp() at time zone 'America/Sao_Paulo')::date + interval '1 year'))::date - 10;
  current_day date := (statement_timestamp() at time zone 'America/Sao_Paulo')::date;
  attributes jsonb;
  ids uuid[];
  historical_id uuid;
  historical_date date;
begin
  if anchor <= current_day then anchor := make_date(extract(year from current_day)::int + 1, 12, 22); end if;
  attributes := jsonb_build_object('title','Quinzenal','cadence_days',14,'first_on',anchor,'starts_time','19:30',
    'description','Evento de teste','price_cents',2500,'prizes','Brinde');

  insert into auth.users (id, email, email_confirmed_at, encrypted_password) values
    (rep, 'fixture-event-rep@ether.com.br', now(), 'test'),
    (master, 'fixture-event-master@ether.com.br', now(), 'test'),
    (incomplete, 'fixture-event-incomplete@ether.com.br', now(), 'test');
  insert into public.admin_profiles (user_id,name,role) values
    (rep,'Rep','representatives'), (master,'Master','master'), (incomplete,'Incomplete','representatives');
  insert into public.stores (id,slug,name,representative_id,completed) values
    (shop,'event-fixture-store','Loja representante',rep,true),
    (master_shop,'event-fixture-master-store','Loja master',master,true),
    (gen_random_uuid(),'event-fixture-incomplete-store','Loja incompleta',incomplete,false);
  assert not has_function_privilege('anon', 'public.admin_event_calendar(uuid,integer)', 'execute');
  assert not has_table_privilege('authenticated', 'public.event_stages', 'update');

  perform set_config('request.jwt.claim.sub', incomplete::text, true);
  begin
    perform public.admin_save_event_series(series,null,attributes);
    raise exception 'Incomplete store could create series';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', rep::text, true);
  assert public.admin_save_event_series(series,null,attributes) = series;
  assert public.admin_save_event_series(series,null,attributes) = series;
  perform admin_private.sync_event_stages(series);
  select array_agg(id order by number) into ids from public.event_stages where series_id = series;
  assert array_length(ids,1) = 8;
  assert (select starts_on from public.event_stages where id=ids[2]) = anchor + 14;
  assert extract(year from anchor + 14) > extract(year from anchor);
  assert public.admin_reschedule_event_stage(ids[2],0,anchor+15) = ids[2];
  assert (select starts_on from public.event_stages where id=ids[1]) = anchor;
  assert (select starts_on from public.event_stages where id=ids[2]) = anchor + 15;
  assert (select starts_on from public.event_stages where id=ids[3]) = anchor + 29;
  assert (select array_agg(id order by number) from public.event_stages where series_id=series) = ids;
  begin
    perform public.admin_reschedule_event_stage(ids[3],1,anchor+2);
    raise exception 'Reordered a stage before its predecessor';
  exception when invalid_parameter_value then null;
  end;

  assert public.admin_save_event_series(weekly,null,attributes || '{"title":"Semanal","cadence_days":7}') = weekly;
  assert not exists (select 1 from public.event_stages where series_id=weekly and starts_on <> anchor + (number-1)*7);
  -- Simulate a stage whose start has passed while retaining its UUID and snapshot.
  update public.event_stages set starts_on=current_day-1 where id=ids[1];
  historical_id := ids[1];
  historical_date := current_day-1;
  perform admin_private.fill_event_calendar();
  assert (select count(*) from public.event_stages where series_id=series and starts_at>statement_timestamp()) >= 8;
  assert public.admin_save_event_series(series,1,attributes || jsonb_build_object(
    'title','Atualizado','first_on',anchor+2,'price_cents',0,'cadence_days',7)) = series;
  assert (select starts_on from public.event_stages where id=historical_id) = historical_date;
  assert (select title from public.event_stages where id=historical_id) = 'Quinzenal';
  assert (select starts_on from public.event_stages where id=ids[2]) = anchor+2;
  assert (select starts_on from public.event_stages where id=ids[3]) = anchor+9;
  assert (select price_cents from public.event_stages where id=ids[3]) = 0;
  begin
    perform public.admin_reschedule_event_stage(historical_id,2,anchor);
    raise exception 'An elapsed stage was rescheduled';
  exception when invalid_parameter_value then null;
  end;

  perform set_config('request.jwt.claim.sub', master::text, true);
  assert public.admin_save_event_series(master_series,null,attributes) = master_series;
  assert (select count(distinct item ->> 'store_id') from jsonb_array_elements(public.admin_event_calendar() -> 'stages') item) = 2;
  assert not exists (select 1 from jsonb_array_elements(public.admin_event_calendar(shop) -> 'stages') item
    where item ->> 'store_id' <> shop::text);
  begin
    perform public.admin_save_event_series(series,2,attributes);
    raise exception 'Master overwrote another store series';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claim.sub', rep::text, true);
  assert jsonb_array_length(public.admin_event_calendar(master_shop) -> 'stages') = 0;
end;
$$;

rollback;
