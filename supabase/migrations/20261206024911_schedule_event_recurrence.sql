create extension if not exists pg_cron;

select cron.schedule(
  'agenda-ether-event-recurrence',
  '0 * * * *',
  'select admin_private.fill_event_calendar()'
);
