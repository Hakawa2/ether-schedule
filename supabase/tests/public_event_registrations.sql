-- Run against an isolated local database after applying the application migrations.
begin;

do $$
declare
  owner_id uuid := gen_random_uuid();
  shop_id uuid := gen_random_uuid();
  hidden_shop_id uuid := gen_random_uuid();
  series_id uuid := gen_random_uuid();
  hidden_series_id uuid := gen_random_uuid();
  future_id uuid := gen_random_uuid();
  history_id uuid := gen_random_uuid();
  hidden_id uuid := gen_random_uuid();
  current_week_id uuid := gen_random_uuid();
  next_week_id uuid := gen_random_uuid();
  today date := (statement_timestamp() at time zone 'America/Sao_Paulo')::date;
  future_on date := today + 7;
  next_sunday date := today - extract(dow from today)::integer + 7;
  last_saturday timestamptz := ((next_sunday - 1) + time '23:59:59') at time zone 'America/Sao_Paulo';
  roster jsonb;
  events jsonb;
begin
  insert into auth.users (id, email, email_confirmed_at, encrypted_password)
  values (owner_id, 'fixture-agenda@ether.com.br', now(), 'fixture');
  insert into public.admin_profiles (user_id, name, role) values (owner_id, 'Fixture', 'representatives');
  insert into public.stores (id, slug, name, published, completed, representative_id) values
    (shop_id, 'fixture-agenda-shop', 'Loja publicada', true, true, owner_id),
    (hidden_shop_id, 'fixture-hidden-shop', 'Loja rascunho', false, false, null);
  insert into public.event_series (id,store_id,title,cadence_days,first_on,starts_time,anchor_on) values
    (series_id, shop_id, 'Torneio', 7, today - 7, '18:00', future_on),
    (hidden_series_id, hidden_shop_id, 'Invisível', 7, future_on, '18:00', future_on);
  insert into public.event_stages (id,series_id,number,starts_on,starts_time,title, description,price_cents,prizes) values
    (history_id,series_id,1,today-7,'18:00','Anterior','',0,''),
    (future_id,series_id,2,future_on,'18:00','Torneio','',0,''),
    (hidden_id,hidden_series_id,1,future_on,'18:00','Invisível','',0,''),
    (current_week_id,series_id,3,next_sunday - 1,'23:59:59','Nesta semana','',0,''),
    (next_week_id,series_id,4,next_sunday,'00:00','Semana seguinte','',0,'');

  assert not has_schema_privilege('anon', 'admin_private', 'usage');
  assert not has_table_privilege('anon', 'admin_private.event_registrations', 'select');
  assert not has_table_privilege('authenticated', 'admin_private.event_registrations', 'update');
  set local role anon;
  events := public_event_page();
  assert not exists (select 1 from jsonb_array_elements(events -> 'stages') e where e ->> 'id' in (future_id::text, next_week_id::text));
  if last_saturday > clock_timestamp() + interval '1 second' then
    assert public_register_for_stage(current_week_id, 'Nick semanal', 'semanal@example.org') = 'registered';
    assert exists (
      select 1 from jsonb_array_elements(public_event_page('fixture-agenda-shop') -> 'stages') e
      where e ->> 'id' = current_week_id::text and e ->> 'participant_count' = '1'
    );
  end if;
  assert not exists (select 1 from jsonb_array_elements(events -> 'stages') e where e ->> 'id' in (history_id::text, hidden_id::text));
  assert jsonb_array_length(public_event_page('fixture-agenda-shop', true) -> 'stages') = 1;
  assert public_event_page('fixture-agenda-shop', true) #>> '{stages,0,open}' = 'false';
  assert jsonb_array_length(public_event_page('fixture-hidden-shop') -> 'stages') = 0;
  assert public_stage_participants(hidden_id) is null;
  assert public_register_for_stage(history_id, 'Atrasado', 'fixture@example.org') = 'closed';
  assert public_register_for_stage(hidden_id, 'Oculto', 'fixture@example.org') = 'closed';

  for player in 1..12 loop
    assert public_register_for_stage(future_id, 'Jogador ' || player, 'fixture-' || player || '@example.org') = 'registered';
  end loop;
  assert public_register_for_stage(future_id, ' jogador 1 ', 'fixture-1@example.org') = 'nick_taken';
  assert public_register_for_stage(future_id, 'JOGADOR 1', 'other@example.org') = 'nick_taken';
  roster := public_stage_participants(future_id);
  assert jsonb_array_length(roster -> 'nicks') = 12;
  assert roster #>> '{nicks,8}' = 'Jogador 9';
  assert position('@example.org' in roster::text) = 0;

  assert public_cancel_stage_registration(future_id, 'Jogador 2', 'fixture-3@example.org') = 'unmatched';
  assert public_cancel_stage_registration(future_id, 'Jogador 2', ' Fixture-2@Example.ORG ') = 'cancelled';
  assert public_cancel_stage_registration(future_id, 'Jogador 2', 'fixture-2@example.org') = 'unmatched';
  assert jsonb_array_length(public_stage_participants(future_id) -> 'nicks') = 11;
  for attempt in 1..8 loop
    assert public_cancel_stage_registration(future_id, 'Jogador 1', 'wrong@example.org') = 'unmatched';
  end loop;
  assert public_cancel_stage_registration(future_id, 'Jogador 1', 'fixture-1@example.org') = 'limited';

  reset role;
  delete from admin_private.event_registrations where stage_id = current_week_id;
  delete from public.event_stages where id in (current_week_id, next_week_id);
  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  set local role authenticated;
  assert admin_reschedule_event_stage(future_id, 0, future_on + 1) = future_id;
  assert jsonb_array_length(public_stage_participants(future_id) -> 'nicks') = 11;
  reset role;
  update public.event_stages set starts_on = today - 1 where id = future_id;
  set local role anon;
  assert public_stage_participants(future_id) ->> 'open' = 'false';
  assert public_cancel_stage_registration(future_id, 'Jogador 3', 'fixture-3@example.org') = 'closed';
end;
$$;

rollback;
