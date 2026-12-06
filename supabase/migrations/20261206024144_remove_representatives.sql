alter table public.representative_invites
  add column registration_id uuid not null default gen_random_uuid() unique,
  add column removal_user_id uuid;

create function public.begin_representative_removal(actor_id uuid, target_registration uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare registration public.representative_invites;
begin
  perform 1 from public.admin_profiles where user_id = actor_id and role = 'master' for share;
  if not found then return jsonb_build_object('status', 'forbidden'); end if;

  select * into registration from public.representative_invites
  where registration_id = target_registration for update;
  if not found then return jsonb_build_object('status', 'removed'); end if;
  if registration.removal_user_id is not null then
    if exists (select 1 from public.admin_profiles where user_id = registration.removal_user_id) then
      return jsonb_build_object('status', 'forbidden');
    end if;
    return jsonb_build_object('status', 'revoked', 'user_id', registration.removal_user_id);
  end if;

  if registration.user_id is null then
    delete from public.representative_invites where registration_id = target_registration;
    return jsonb_build_object('status', 'removed');
  end if;

  perform 1 from public.admin_profiles
  where user_id = registration.user_id and role = 'representatives' for update;
  if not found then return jsonb_build_object('status', 'forbidden'); end if;

  update public.representative_invites
  set removal_user_id = registration.user_id, code_digest = null, code_expires_at = null,
    activation_ticket = null, activation_deadline = null
  where registration_id = target_registration;

  -- The existing FK detaches the store without modifying its public data.
  delete from public.admin_profiles where user_id = registration.user_id;
  return jsonb_build_object('status', 'revoked', 'user_id', registration.user_id);
end;
$$;

create function public.finish_representative_removal(actor_id uuid, target_registration uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare registration public.representative_invites;
begin
  perform 1 from public.admin_profiles where user_id = actor_id and role = 'master' for share;
  if not found then return 'forbidden'; end if;

  select * into registration from public.representative_invites
  where registration_id = target_registration for update;
  if not found then return 'removed'; end if;
  if registration.removal_user_id is null then return 'pending'; end if;

  if exists (
    select 1 from auth.users u where u.id = registration.removal_user_id and u.deleted_at is null
  ) then
    return 'pending';
  end if;

  delete from public.representative_invites where registration_id = target_registration;
  return 'removed';
end;
$$;

revoke execute on function public.begin_representative_removal(uuid, uuid),
  public.finish_representative_removal(uuid, uuid) from public, anon, authenticated;
grant execute on function public.begin_representative_removal(uuid, uuid),
  public.finish_representative_removal(uuid, uuid) to service_role;

create or replace function public.admin_directory()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admin_profiles where user_id = (select auth.uid()) and role = 'master') then
    raise exception 'Forbidden' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'stores', (select coalesce(jsonb_agg(to_jsonb(s) - 'representative_id' ||
      jsonb_build_object('representative', p.name) order by s.name), '[]')
      from public.stores s left join public.admin_profiles p on p.user_id = s.representative_id),
    'representatives', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', i.registration_id, 'name', i.name, 'email', i.email, 'phone', i.phone, 'store', s.name,
      'status', case when i.removal_user_id is not null then 'removing'
            when u.email_confirmed_at is not null and nullif(u.encrypted_password, '') is not null
            then 'active' else i.status end
    ) order by i.name), '[]')
      from public.representative_invites i
      left join auth.users u on u.id = i.user_id
      left join public.stores s on s.representative_id = i.user_id)
  );
end;
$$;

create or replace function public.issue_representative_code(
  target_email text, digest text, representative_name text default null, representative_phone text default null
)
returns text language plpgsql security definer set search_path = ''
as $$
declare registration public.representative_invites;
begin
  if representative_name is not null then
    insert into public.representative_invites (email, name, phone)
    values (target_email, representative_name, representative_phone)
    on conflict (email) do nothing;
    if not found then return 'duplicate'; end if;
  end if;

  select * into registration from public.representative_invites
  where email = target_email for update;
  if not found then return 'missing'; end if;
  if registration.removal_user_id is not null then return 'removing'; end if;
  if registration.activation_deadline > statement_timestamp() then return 'busy'; end if;

  if exists (
    select 1 from auth.users u
    where lower(u.email) = target_email
      and (u.id is distinct from registration.user_id or nullif(u.encrypted_password, '') is not null)
  ) then
    if representative_name is not null then
      delete from public.representative_invites where email = target_email;
    end if;
    return 'active';
  end if;

  update public.representative_invites
  set code_digest = digest, code_expires_at = statement_timestamp() + interval '24 hours',
    code_used_at = null, attempt_window = null, attempt_count = 0,
    activation_ticket = null, activation_deadline = null, status = 'sent'
  where email = target_email;
  return 'issued';
end;
$$;

create or replace function admin_private.link_invited_representative()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare invitation public.representative_invites;
begin
  if new.invited_at is null then return new; end if;

  select * into invitation from public.representative_invites
  where email = lower(new.email) and nonce::text = new.raw_user_meta_data ->> 'provisioning_nonce'
    and user_id is null and removal_user_id is null
  for update;

  if found then
    insert into public.admin_profiles (user_id, name, phone, role)
    values (new.id, invitation.name, invitation.phone, 'representatives');

    update public.representative_invites set user_id = new.id
    where email = invitation.email;
  end if;
  return new;
end;
$$;
