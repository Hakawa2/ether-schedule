alter table public.stores
  add column color_primary text check (color_primary ~ '^#[0-9a-fA-F]{6}$'),
  add column color_secondary text check (color_secondary ~ '^#[0-9a-fA-F]{6}$'),
  add column color_text text check (color_text ~ '^#[0-9a-fA-F]{6}$');

-- The existing catalogue policy restricts these columns to published stores.
grant select (address, phone, social_links, hours, banner_path, color_primary, color_secondary, color_text)
on public.stores to anon, authenticated;

-- Keep custom colors on save by clients that do not send the new fields.
create or replace function public.admin_save_store(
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
    color_primary = case when details ? 'color_primary' then nullif(details ->> 'color_primary', '') else saved.color_primary end,
    color_secondary = case when details ? 'color_secondary' then nullif(details ->> 'color_secondary', '') else saved.color_secondary end,
    color_text = case when details ? 'color_text' then nullif(details ->> 'color_text', '') else saved.color_text end,
    published = saved.published or finish,
    completed = saved.completed or finish,
    revision = saved.revision + 1
  where id = saved.id returning * into saved;

  return to_jsonb(saved) - 'representative_id';
end;
$$;
