create table public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  logo_url text
);

alter table public.stores enable row level security;

revoke all on table public.stores from public, anon, authenticated;
grant select on table public.stores to anon, authenticated;

create policy "Stores can be read publicly"
  on public.stores for select
  to anon, authenticated
  using (true);
