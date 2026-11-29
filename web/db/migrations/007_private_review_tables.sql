-- The app uses its server-side PostgreSQL connection. Data API roles do not need these tables.
alter table review_events enable row level security;
alter table review_states enable row level security;
alter table review_sessions enable row level security;

revoke all on table review_events, review_states, review_sessions from public;
revoke all on sequence review_events_id_seq from public;

do $$
declare
  api_role text;
begin
  for api_role in
    select rolname from pg_roles where rolname in ('anon', 'authenticated', 'service_role')
  loop
    execute format('revoke all on table review_events, review_states, review_sessions from %I', api_role);
    execute format('revoke all on sequence review_events_id_seq from %I', api_role);
  end loop;
end;
$$;
