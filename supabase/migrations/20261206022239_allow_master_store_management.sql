-- The existing store RPCs and Storage policies still scope writes to auth.uid().
-- Both administrative roles can manage a store linked to their own account.
create or replace function admin_private.representative_ready()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admin_profiles p join auth.users u on u.id = p.user_id
    where p.user_id = (select auth.uid()) and p.role in ('master', 'representatives')
    and u.email_confirmed_at is not null and nullif(u.encrypted_password, '') is not null
  )
$$;
