insert into public.admin_profiles (user_id, name, role)
select id, 'haka', 'master'
from auth.users
where lower(email) = 'haka@ether.com.br' and email_confirmed_at is not null
on conflict (user_id) do update set name = excluded.name, role = excluded.role;
