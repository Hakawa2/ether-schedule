create table public.admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  role text not null check (role in ('master', 'representatives'))
);

alter table public.admin_profiles enable row level security;

revoke all on table public.admin_profiles from public, anon, authenticated;
grant select on table public.admin_profiles to authenticated;
grant select, insert, update, delete on table public.admin_profiles to service_role;

create policy "Users can read their own administrative profile"
  on public.admin_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Link an existing, confirmed Auth account. Auth manages credentials.
insert into public.admin_profiles (user_id, name, role)
select id, 'haka', 'master'
from auth.users
where lower(email) = 'haka@ether.com.br'
  and email_confirmed_at is not null;
