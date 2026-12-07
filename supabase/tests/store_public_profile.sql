begin;

insert into auth.users (id, email, email_confirmed_at, encrypted_password)
values ('c4219167-ef40-4e3d-a7df-ea6db0889112', 'store-profile-check@example.test', now(), 'fixture');

insert into public.admin_profiles (user_id, name, role)
values ('c4219167-ef40-4e3d-a7df-ea6db0889112', 'Loja teste', 'representatives');

insert into public.stores (slug, name, address, published)
values ('perfil-rascunho-fixture', 'Perfil em rascunho', 'Endereço de rascunho', false);

set local role authenticated;
select set_config('request.jwt.claim.sub', 'c4219167-ef40-4e3d-a7df-ea6db0889112', true);

do $$
declare
  saved jsonb;
  details jsonb := jsonb_build_object(
    'name', 'Perfil em teste',
    'slug', 'perfil-publico-fixture',
    'address', 'Rua de teste',
    'phone', '11987654321',
    'social_links', array['https://example.test/loja'],
    'hours', (select jsonb_agg(jsonb_build_object('closed', false, 'opens', '08:30', 'closes', '18:00'))
      from generate_series(1, 7))
  );
begin
  saved := public.admin_save_store(details || jsonb_build_object('color_primary', '#165532'), 0, false);
  assert saved ->> 'color_primary' = '#165532';
  assert saved ->> 'published' = 'false';
  assert not exists (select 1 from public.stores where slug = 'perfil-publico-fixture'),
    'A consulta pública deve omitir o rascunho mesmo para o dono';
  assert public.admin_store() ->> 'name' = 'Perfil em teste';

  begin
    perform public.admin_save_store(details || jsonb_build_object('color_primary', 'invalid'), 1, true);
    raise exception 'Uma cor fora do formato foi salva';
  exception when check_violation then
    null;
  end;

  -- Clientes anteriores podem gravar sem enviar os campos da paleta.
  saved := public.admin_save_store(details, 1, true);
  assert saved ->> 'color_primary' = '#165532';
  assert saved ->> 'published' = 'true';
end;
$$;

set local role anon;

do $$
declare
  profile record;
begin
  select color_primary, color_secondary, color_text, address, phone, social_links, hours, banner_path
    into strict profile from public.stores where slug = 'perfil-publico-fixture';
  assert profile.color_primary = '#165532';
  assert profile.color_secondary is null and profile.color_text is null;
  assert profile.address = 'Rua de teste' and profile.phone = '11987654321';
  assert profile.hours -> 0 ->> 'opens' = '08:30';
  assert profile.social_links[1] = 'https://example.test/loja';
  assert not exists (select address from public.stores where slug = 'perfil-rascunho-fixture');
  assert not has_column_privilege('public.stores', 'representative_id', 'select');
  assert not has_column_privilege('public.stores', 'revision', 'select');
  assert not has_function_privilege('public.admin_save_store(jsonb, integer, boolean, boolean)', 'execute');
end;
$$;

rollback;
