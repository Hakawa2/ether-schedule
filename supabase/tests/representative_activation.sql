-- Run against an isolated local database after applying the migrations.
begin;

do $$
declare
  first_email text := 'fixture-first@ether.com.br';
  legacy_email text := 'fixture-legacy@ether.com.br';
  legacy_id uuid := gen_random_uuid();
  first_id uuid := gen_random_uuid();
  reservation jsonb;
  ticket uuid;
  initial_hash text;
begin
  assert not has_function_privilege('anon', 'public.issue_representative_code(text,text,text,text)', 'EXECUTE');
  assert not has_function_privilege('authenticated', 'public.reserve_representative_activation(text,text,text)', 'EXECUTE');

  assert issue_representative_code(first_email, 'digest-1', 'First', '123456789') = 'issued';
  assert issue_representative_code(first_email, 'other', 'Duplicate', '123456789') = 'duplicate';
  assert reserve_representative_activation(first_email, 'wrong', 'source-1') ->> 'status' = 'invalid';
  assert issue_representative_code(first_email, 'digest-2') = 'issued';
  assert reserve_representative_activation(first_email, 'digest-1', 'source-1') ->> 'status' = 'invalid';
  reservation := reserve_representative_activation(first_email, 'digest-2', 'source-1');
  assert reservation ->> 'status' = 'reserved';
  assert reserve_representative_activation(first_email, 'digest-2', 'source-1') ->> 'status' = 'busy';
  ticket := (reservation ->> 'ticket')::uuid;
  assert issue_representative_code(first_email, 'next') = 'busy';
  perform release_representative_activation(first_email, ticket);
  reservation := reserve_representative_activation(first_email, 'digest-2', 'source-1');
  assert reservation ->> 'status' = 'reserved';
  begin
    -- Auth would insert the user and then attach app_metadata in the same transaction.
    insert into auth.users (id, email, encrypted_password, email_confirmed_at)
    values (first_id, first_email, 'fixture-created-hash', now());
    update auth.users set raw_app_meta_data = jsonb_build_object('representative_activation_ticket', ticket)
    where id = first_id;
    raise exception 'Accepted a stale reservation';
  exception when insufficient_privilege then null;
  end;
  assert not exists (select 1 from auth.users where id = first_id);
  insert into auth.users (id, email, encrypted_password, email_confirmed_at)
  values (first_id, first_email, 'fixture-created-hash', now());
  update auth.users set raw_app_meta_data = jsonb_build_object('representative_activation_ticket', reservation ->> 'ticket')
  where id = first_id;
  assert exists (select 1 from admin_profiles where user_id = first_id and role = 'representatives');
  assert reserve_representative_activation(first_email, 'digest-2', 'source-1') ->> 'status' = 'active';
  assert issue_representative_code(first_email, 'not-allowed') = 'active';

  insert into auth.users (id, email) values (legacy_id, legacy_email);
  insert into admin_profiles (user_id, name, role, phone) values (legacy_id, 'Legacy', 'representatives', '123456789');
  insert into representative_invites (user_id, email, name, phone) values (legacy_id, legacy_email, 'Legacy', '123456789');
  assert issue_representative_code(legacy_email, 'legacy-1') = 'issued';
  update representative_invites set code_expires_at = clock_timestamp() - interval '1 second' where email = legacy_email;
  assert reserve_representative_activation(legacy_email, 'legacy-1', 'source-2') ->> 'status' = 'invalid';
  assert issue_representative_code(legacy_email, 'legacy-2') = 'issued';
  for attempt in 1..5 loop
    assert reserve_representative_activation(legacy_email, 'wrong', 'source-2') ->> 'status' = 'invalid';
  end loop;
  assert reserve_representative_activation(legacy_email, 'legacy-2', 'source-2') ->> 'status' = 'invalid';
  update representative_invites set attempt_window = statement_timestamp() - interval '16 minutes' where email = legacy_email;
  reservation := reserve_representative_activation(legacy_email, 'legacy-2', 'source-2');
  assert (reservation ->> 'user_id')::uuid = legacy_id;
  update auth.users set encrypted_password = 'fixture-legacy-first-hash' where id = legacy_id;
  begin
    update auth.users set encrypted_password = 'fixture-second-hash' where id = legacy_id;
    raise exception 'Overwrote the existing password';
  exception when insufficient_privilege then null;
  end;
  select encrypted_password into initial_hash from auth.users where id = legacy_id;
  assert initial_hash = 'fixture-legacy-first-hash';
  update auth.users set raw_app_meta_data = jsonb_build_object('representative_activation_ticket', reservation ->> 'ticket')
  where id = legacy_id;
  assert (select code_used_at is not null from representative_invites where email = legacy_email);

  for attempt in 1..30 loop
    assert reserve_representative_activation('unknown@ether.com.br', 'wrong', 'limited-source') ->> 'status' = 'invalid';
  end loop;
  assert reserve_representative_activation('unknown@ether.com.br', 'wrong', 'limited-source') ->> 'status' = 'limited';
end;
$$;

rollback;
