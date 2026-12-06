alter table public.representative_invites
  add column code_digest text,
  add column code_expires_at timestamptz,
  add column code_used_at timestamptz,
  add column attempt_window timestamptz,
  add column attempt_count integer not null default 0,
  add column activation_ticket uuid,
  add column activation_deadline timestamptz;

create table admin_private.activation_rate_limits (
  source text primary key,
  window_at timestamptz not null,
  attempts integer not null
);
create index activation_rate_limits_window_idx on admin_private.activation_rate_limits (window_at);

create function public.issue_representative_code(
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

create function public.reserve_representative_activation(target_email text, digest text, source_digest text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  registration public.representative_invites;
  request_time timestamptz := statement_timestamp();
  origin_attempts integer;
  ticket uuid;
begin
  -- Opportunistically remove old source buckets so the limiter does not grow indefinitely.
  if random() < 0.01 then
    delete from admin_private.activation_rate_limits where window_at < request_time - interval '1 day';
  end if;
  insert into admin_private.activation_rate_limits as bucket (source, window_at, attempts)
  values (source_digest, request_time, 1)
  on conflict (source) do update set
    attempts = case when bucket.window_at <= request_time - interval '15 minutes'
      then 1 else least(bucket.attempts + 1, 31) end,
    window_at = case when bucket.window_at <= request_time - interval '15 minutes'
      then request_time else bucket.window_at end
  returning attempts into origin_attempts;
  if origin_attempts > 30 then return jsonb_build_object('status', 'limited'); end if;

  select * into registration from public.representative_invites
  where email = target_email for update;
  if not found or registration.code_expires_at is null or registration.code_expires_at <= request_time then
    return jsonb_build_object('status', 'invalid');
  end if;

  if registration.attempt_window is null or registration.attempt_window <= request_time - interval '15 minutes' then
    registration.attempt_window := request_time;
    registration.attempt_count := 0;
  end if;
  if registration.attempt_count >= 5 then return jsonb_build_object('status', 'invalid'); end if;

  update public.representative_invites
  set attempt_window = registration.attempt_window, attempt_count = registration.attempt_count + 1
  where email = target_email;

  if registration.code_digest is distinct from digest then return jsonb_build_object('status', 'invalid'); end if;
  if registration.code_used_at is not null or exists (
    select 1 from auth.users u
    where u.id = registration.user_id and nullif(u.encrypted_password, '') is not null
  ) then
    return jsonb_build_object('status', 'active');
  end if;
  if registration.activation_deadline > request_time then return jsonb_build_object('status', 'busy'); end if;

  ticket := gen_random_uuid();
  update public.representative_invites
  set activation_ticket = ticket, activation_deadline = request_time + interval '2 minutes'
  where email = target_email;
  return jsonb_build_object('status', 'reserved', 'ticket', ticket, 'user_id', registration.user_id);
end;
$$;

create function public.release_representative_activation(target_email text, ticket uuid)
returns void language sql security definer set search_path = ''
as $$
  update public.representative_invites
  set activation_ticket = null, activation_deadline = null
  where email = target_email and activation_ticket = ticket
$$;

-- Auth writes trusted app_metadata through its administrative API in the same transaction
-- as the password. Roll back the Auth transaction if the reservation is no longer valid.
create function admin_private.consume_representative_activation()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare registration public.representative_invites;
begin
  select * into registration from public.representative_invites
  where email = lower(new.email)
    and activation_ticket::text = new.raw_app_meta_data ->> 'representative_activation_ticket'
    and activation_deadline > clock_timestamp() and code_expires_at > clock_timestamp()
    and code_used_at is null
  for update;
  if not found
    or nullif(new.encrypted_password, '') is null
    or (registration.user_id is not null and registration.user_id is distinct from new.id)
  then
    raise exception 'Invalid representative activation' using errcode = '42501';
  end if;

  if registration.user_id is null then
    insert into public.admin_profiles (user_id, name, phone, role)
    values (new.id, registration.name, registration.phone, 'representatives');
  elsif not exists (
    select 1 from public.admin_profiles where user_id = new.id and role = 'representatives'
  ) then
    raise exception 'Invalid representative profile' using errcode = '42501';
  end if;

  update public.representative_invites
  set user_id = new.id, code_used_at = clock_timestamp(), activation_ticket = null, activation_deadline = null
  where email = registration.email;
  return new;
end;
$$;

create trigger consume_representative_activation_on_insert
after insert on auth.users for each row
when (new.raw_app_meta_data ->> 'representative_activation_ticket' is not null)
execute function admin_private.consume_representative_activation();

create trigger consume_representative_activation_on_metadata
after update of raw_app_meta_data on auth.users for each row
when (new.raw_app_meta_data ->> 'representative_activation_ticket' is not null
  and new.raw_app_meta_data ->> 'representative_activation_ticket'
    is distinct from old.raw_app_meta_data ->> 'representative_activation_ticket')
execute function admin_private.consume_representative_activation();

-- An existing password can appear between reservation and the Auth update
-- (for example, a legacy invitation completing concurrently).
create function admin_private.protect_existing_representative_password()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (
    select 1 from public.representative_invites
    where user_id = old.id and code_used_at is null and activation_deadline > statement_timestamp()
  ) then
    raise exception 'Representative password already exists' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger protect_existing_representative_password
before update of encrypted_password on auth.users for each row
when (nullif(old.encrypted_password, '') is not null and new.encrypted_password is distinct from old.encrypted_password)
execute function admin_private.protect_existing_representative_password();

revoke execute on function public.issue_representative_code(text, text, text, text),
  public.reserve_representative_activation(text, text, text),
  public.release_representative_activation(text, uuid) from public, anon, authenticated;
grant execute on function public.issue_representative_code(text, text, text, text),
  public.reserve_representative_activation(text, text, text),
  public.release_representative_activation(text, uuid) to service_role;
revoke execute on function admin_private.consume_representative_activation(),
  admin_private.protect_existing_representative_password() from public, anon, authenticated;
