-- Run against an isolated local database with the project migrations applied.
begin;

do $$
declare
  master_id uuid := gen_random_uuid();
  representative_id uuid := gen_random_uuid();
  shop_id uuid := gen_random_uuid();
  active_id uuid := gen_random_uuid();
  pending_id uuid := gen_random_uuid();
  invalid_id uuid := gen_random_uuid();
  legacy_nonce uuid := gen_random_uuid();
  pending_email text := 'remove-pending@ether.com.br';
  active_email text := 'remove-active@ether.com.br';
  result jsonb;
  ticket uuid;
  image_path text := shop_id || '/logo/' || gen_random_uuid() || '.jpg';
begin
  insert into auth.users (id, email, encrypted_password, email_confirmed_at)
  values (master_id, 'remove-master@ether.com.br', 'fixture', now()),
    (representative_id, active_email, 'fixture', now());
  insert into admin_profiles (user_id, name, role) values
    (master_id, 'Master fixture', 'master'),
    (representative_id, 'Representative fixture', 'representatives');
  insert into representative_invites (registration_id, user_id, email, name, phone, code_digest, code_expires_at, nonce)
  values (active_id, representative_id, active_email, 'Active fixture', '123456789', 'active-digest', now() + interval '1 day', legacy_nonce),
    (pending_id, null, pending_email, 'Pending fixture', '123456789', 'pending-digest', now() + interval '1 day', gen_random_uuid()),
    (invalid_id, master_id, 'remove-master@ether.com.br', 'Master fixture', '123456789', null, null, gen_random_uuid());
  insert into stores (id, slug, name, representative_id, published, completed, logo_path)
  values (shop_id, 'fixture-removal-store', 'Preserved store', representative_id, true, true, image_path);
  insert into storage.objects (bucket_id, name) values ('store-media', image_path);

  assert not has_function_privilege('anon', 'public.begin_representative_removal(uuid,uuid)', 'EXECUTE');
  assert not has_function_privilege('authenticated', 'public.finish_representative_removal(uuid,uuid)', 'EXECUTE');
  assert begin_representative_removal(representative_id, active_id) ->> 'status' = 'forbidden';
  assert begin_representative_removal(master_id, invalid_id) ->> 'status' = 'forbidden';
  assert exists (select 1 from admin_profiles where user_id = master_id and role = 'master');

  perform set_config('request.jwt.claim.sub', representative_id::text, true);
  assert admin_context() ->> 'role' = 'representatives';
  assert admin_private.store_media_access(image_path, false);

  result := begin_representative_removal(master_id, active_id);
  assert result ->> 'status' = 'revoked';
  assert result ->> 'user_id' = representative_id::text;
  assert admin_context() is null;
  assert admin_store() is null;
  assert not admin_private.store_media_access(image_path, false);
  begin
    perform admin_save_store('{}', 0, false, true);
    raise exception 'Old representative session can still write';
  exception when insufficient_privilege then null;
  end;
  assert exists (
    select 1 from stores s where s.id = shop_id and slug = 'fixture-removal-store' and published
      and completed and logo_path = image_path and s.representative_id is null
  );
  assert exists (select 1 from storage.objects where name = image_path);
  assert exists (select 1 from auth.users where id = representative_id and deleted_at is null);
  assert finish_representative_removal(master_id, active_id) = 'pending';

  perform set_config('request.jwt.claim.sub', master_id::text, true);
  assert exists (select 1 from jsonb_array_elements(admin_directory() -> 'representatives') person
    where person ->> 'id' = active_id::text and person ->> 'status' = 'removing');
  assert issue_representative_code(active_email, 'should-not-issue') = 'removing';
  assert reserve_representative_activation(active_email, 'active-digest', 'removal-auth-test') ->> 'status' = 'invalid';
  update auth.users set invited_at = now(), raw_user_meta_data = jsonb_build_object('provisioning_nonce', legacy_nonce)
  where id = representative_id;
  assert not exists (select 1 from admin_profiles where user_id = representative_id);
  assert begin_representative_removal(master_id, active_id) = result;

  -- Simulate the committed Auth API soft delete in the local fixture.
  update auth.users set deleted_at = now(), encrypted_password = null, email = 'deleted-fixture@example.invalid'
  where id = representative_id;
  assert issue_representative_code(active_email, 'still-removing') = 'removing';
  assert finish_representative_removal(master_id, active_id) = 'removed';
  assert finish_representative_removal(master_id, active_id) = 'removed';
  assert not exists (select 1 from jsonb_array_elements(admin_directory() -> 'representatives') person
    where person ->> 'id' = active_id::text);

  result := reserve_representative_activation(pending_email, 'pending-digest', 'removal-auth-test');
  assert result ->> 'status' = 'reserved';
  ticket := (result ->> 'ticket')::uuid;
  assert begin_representative_removal(master_id, pending_id) ->> 'status' = 'removed';
  begin
    insert into auth.users (id, email, encrypted_password, raw_app_meta_data)
    values (gen_random_uuid(), pending_email, 'fixture', jsonb_build_object('representative_activation_ticket', ticket));
    raise exception 'A reservation from a removed registration was accepted';
  exception when insufficient_privilege then null;
  end;
  assert issue_representative_code(pending_email, 'new-digest', 'New fixture', '123456789') = 'issued';
  assert begin_representative_removal(master_id, pending_id) ->> 'status' = 'removed';
  assert exists (select 1 from representative_invites where email = pending_email and registration_id <> pending_id);
end;
$$;

rollback;
