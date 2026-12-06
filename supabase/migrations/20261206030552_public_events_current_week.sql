create or replace function public.public_event_page(
  store_slug text default null, show_past boolean default false, page_number integer default 0
)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  events jsonb;
  local_day date := (statement_timestamp() at time zone 'America/Sao_Paulo')::date;
  week_end timestamptz := (local_day - extract(dow from local_day)::integer + 7)::timestamp
    at time zone 'America/Sao_Paulo';
begin
  if page_number is null or page_number < 0 or show_past is null then
    raise exception 'Invalid agenda page' using errcode = '22023';
  end if;
  select coalesce(jsonb_agg(to_jsonb(e) || jsonb_build_object(
    'participant_count', (select count(*) from admin_private.event_registrations r where r.stage_id = e.id)
  )
    order by case when show_past then e.starts_at end desc, e.starts_at asc, e.id), '[]')
  into events from (
    select stage.id, stage.number, stage.title, stage.description, stage.price_cents, stage.prizes,
      stage.starts_on, stage.starts_time, stage.starts_at, shop.name as store_name, shop.slug as store_slug,
      not show_past as open
    from public.event_stages stage
    join public.event_series series on series.id = stage.series_id
    join public.stores shop on shop.id = series.store_id
    where shop.published and (store_slug is null or shop.slug = store_slug)
      and ((stage.starts_at <= statement_timestamp()) = show_past)
      and (show_past or stage.starts_at < week_end)
    order by case when show_past then stage.starts_at end desc, stage.starts_at asc, stage.id
    limit 25 offset (page_number::bigint * 24)
  ) e;
  return jsonb_build_object('stages', events - 24, 'has_more', jsonb_array_length(events) > 24);
end;
$$;
