-- Supabase Auth can set invited_at in an update after inserting the account.
drop trigger link_invited_representative on auth.users;
create trigger link_invited_representative
after insert or update of invited_at on auth.users
for each row
when (new.invited_at is not null)
execute function admin_private.link_invited_representative();
