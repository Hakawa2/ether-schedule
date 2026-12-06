create schema if not exists admin_private;
revoke all on schema admin_private from public, anon, authenticated;

alter table public.admin_profiles add column phone text;

create table public.representative_invites (
  email text primary key,
  name text not null check (btrim(name) <> ''),
  phone text not null check (btrim(phone) <> ''),
  nonce uuid not null default gen_random_uuid() unique,
  user_id uuid unique references public.admin_profiles(user_id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  sent_at timestamptz
);

alter table public.representative_invites enable row level security;
revoke all on public.representative_invites from public, anon, authenticated;
grant select, insert, update on public.representative_invites to service_role;

-- Auth supplies invited_at. The private nonce binds the new account to this invitation.
create function admin_private.link_invited_representative()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare invitation public.representative_invites;
begin
  if new.invited_at is null then return new; end if;

  select * into invitation from public.representative_invites
  where email = lower(new.email) and nonce::text = new.raw_user_meta_data ->> 'provisioning_nonce'
    and user_id is null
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

create trigger link_invited_representative
after insert on auth.users
for each row execute function admin_private.link_invited_representative();

alter table public.stores
  add column address text,
  add column phone text,
  add column social_links text[] not null default '{}',
  add column hours jsonb,
  add column logo_path text,
  add column banner_path text,
  add column representative_id uuid unique references public.admin_profiles(user_id) on delete set null,
  add column published boolean not null default false,
  add column completed boolean not null default false,
  add column revision integer not null default 0;

-- Preserve only rows the anonymous catalogue could already read under the prior RLS policy.
create temporary table previous_catalogue (id uuid primary key) on commit drop;
grant insert on pg_temp.previous_catalogue to anon;
set local role anon;
insert into pg_temp.previous_catalogue (id) select id from public.stores;
reset role;
update public.stores s set published = true
from pg_temp.previous_catalogue visible where visible.id = s.id;
drop table pg_temp.previous_catalogue;

drop policy "Stores can be read publicly" on public.stores;
create policy "Published stores appear in the catalogue"
on public.stores for select to anon, authenticated using (published);

revoke select on public.stores from anon, authenticated;
grant select (id, slug, name, logo_url, logo_path)
on public.stores to anon, authenticated;

create function admin_private.representative_ready()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admin_profiles p join auth.users u on u.id = p.user_id
    where p.user_id = (select auth.uid()) and p.role = 'representatives'
    and u.email_confirmed_at is not null and nullif(u.encrypted_password, '') is not null
  )
$$;

create function public.representative_invite_is_active(account uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.representative_invites i join auth.users u on u.id = i.user_id
    where i.user_id = account
    and u.email_confirmed_at is not null and nullif(u.encrypted_password, '') is not null
  )
$$;

revoke execute on function public.representative_invite_is_active(uuid) from public, anon, authenticated;
grant execute on function public.representative_invite_is_active(uuid) to service_role;

create function public.admin_context()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', user_id, 'name', name, 'role', role,
    'ready', role = 'master' or admin_private.representative_ready()
  )
  from public.admin_profiles where user_id = (select auth.uid())
$$;

create function public.admin_store()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select to_jsonb(s) - 'representative_id'
  from public.stores s
  where s.representative_id = (select auth.uid()) and admin_private.representative_ready()
$$;

create function public.admin_directory()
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
      'name', i.name, 'email', i.email, 'phone', i.phone, 'store', s.name,
      'status', case when u.email_confirmed_at is not null and nullif(u.encrypted_password, '') is not null
            then 'active' else i.status end
    ) order by i.name), '[]')
      from public.representative_invites i
      left join auth.users u on u.id = i.user_id
      left join public.stores s on s.representative_id = i.user_id)
  );
end;
$$;

create function admin_private.valid_store_hours(hours jsonb)
returns boolean language plpgsql immutable set search_path = ''
as $$
declare day jsonb;
begin
  if hours is null or jsonb_typeof(hours) <> 'array' then return false; end if;
  if jsonb_array_length(hours) <> 7 then return false; end if;

  for day in select value from jsonb_array_elements(hours) loop
    if day -> 'closed' = 'true'::jsonb then continue; end if;
    if day -> 'closed' is distinct from 'false'::jsonb
      or coalesce(day ->> 'opens', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      or coalesce(day ->> 'closes', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      or day ->> 'opens' >= day ->> 'closes'
    then return false; end if;
  end loop;
  return true;
end;
$$;

create function public.admin_save_store(
  details jsonb,
  expected_revision integer,
  finish boolean,
  create_draft boolean default false
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  saved public.stores;
  store_name text := nullif(btrim(details ->> 'name'), '');
  store_address text := nullif(btrim(details ->> 'address'), '');
  store_slug text := nullif(btrim(details ->> 'slug'), '');
  links text[];
  media_kind text;
  media_path text;
begin
  if not admin_private.representative_ready() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;

  select * into saved from public.stores where representative_id = actor for update;
  if saved.id is null then
    insert into public.stores (name, slug, representative_id)
    values (coalesce(store_name, 'Loja em cadastro'), 'loja-' || gen_random_uuid(), actor)
    on conflict (representative_id) do nothing returning * into saved;
    if saved.id is null then
      select * into saved from public.stores where representative_id = actor for update;
    end if;
  end if;
  if create_draft then return to_jsonb(saved) - 'representative_id'; end if;
  if saved.revision is distinct from expected_revision then
    raise exception 'Store changed' using errcode = '40001';
  end if;

  if finish or saved.completed then
    if store_name is null or store_address is null or not admin_private.valid_store_hours(details -> 'hours') then
      raise exception 'Missing required store details' using errcode = '22023';
    end if;
  end if;

  if store_slug is null and not saved.published and store_name is not null then
    store_slug := trim(both '-' from regexp_replace(
      lower(translate(store_name, 'ÁÀÃÂÄÉÊÈËÍÌÎÏÓÒÔÕÖÚÙÛÜÇáàãâäéêèëíìîïóòôõöúùûüç',
        'AAAAAEEEEIIIIOOOOOUUUUCaaaaaeeeeiiiiooooouuuuc')), '[^a-z0-9]+', '-', 'g'
    ));
    store_slug := coalesce(nullif(rtrim(left(store_slug, 70), '-'), ''), 'loja') || '-' || saved.id;
  end if;

  links := array(select jsonb_array_elements_text(details -> 'social_links'));
  if exists (select 1 from unnest(links) link where link is null or link !~ '^https?://[^[:space:]]+$') then
    raise exception 'Invalid social link' using errcode = '22023';
  end if;

  foreach media_kind in array array['logo', 'banner'] loop
    media_path := details ->> (media_kind || '_path');
    if media_path is distinct from (to_jsonb(saved) ->> (media_kind || '_path')) and media_path is not null then
      if media_path !~ ('^' || saved.id || '/' || media_kind || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
        or not exists (select 1 from storage.objects where bucket_id = 'store-media' and name = media_path)
      then
        raise exception 'Invalid store media' using errcode = '22023';
      end if;
    end if;
  end loop;

  update public.stores set
    name = coalesce(store_name, saved.name),
    slug = coalesce(store_slug, saved.slug),
    address = store_address,
    phone = nullif(btrim(details ->> 'phone'), ''),
    hours = nullif(details -> 'hours', 'null'::jsonb),
    social_links = links,
    logo_path = details ->> 'logo_path',
    banner_path = details ->> 'banner_path',
    published = saved.published or finish,
    completed = saved.completed or finish,
    revision = saved.revision + 1
  where id = saved.id returning * into saved;

  return to_jsonb(saved) - 'representative_id';
end;
$$;

revoke execute on function public.admin_context(), public.admin_store(), public.admin_directory(),
  public.admin_save_store(jsonb, integer, boolean, boolean) from public, anon;
grant execute on function public.admin_context(), public.admin_store(), public.admin_directory(),
  public.admin_save_store(jsonb, integer, boolean, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-media', 'store-media', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create function admin_private.store_media_access(object_name text, unreferenced boolean)
returns boolean language sql stable security definer set search_path = ''
as $$
  select admin_private.representative_ready() and exists (
    select 1 from public.stores s
    where s.representative_id = (select auth.uid())
    and object_name ~ ('^' || s.id || '/(logo|banner)/[0-9a-f-]{36}\.(jpg|png|webp)$')
    and (not unreferenced or (s.logo_path is distinct from object_name and s.banner_path is distinct from object_name))
  )
$$;

revoke execute on all functions in schema admin_private from public, anon, authenticated;
grant execute on function admin_private.store_media_access(text, boolean) to authenticated;

create policy "Representatives can upload store images" on storage.objects
for insert to authenticated
with check (bucket_id = 'store-media' and admin_private.store_media_access(name, false));

create policy "Representatives can select their store images" on storage.objects
for select to authenticated
using (bucket_id = 'store-media' and admin_private.store_media_access(name, false));

create policy "Representatives can delete unused store images" on storage.objects
for delete to authenticated
using (bucket_id = 'store-media' and admin_private.store_media_access(name, true));
