-- A null attempt records an undone empty start, so a stale browser cannot restore it.
create table mock_attempts (
  student_id text not null,
  paper_key text not null,
  revision integer not null check (revision > 0),
  save_id uuid not null,
  attempt jsonb check (jsonb_typeof(attempt) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (student_id, paper_key)
);

alter table mock_attempts enable row level security;
revoke all on table mock_attempts from public;
do $$
declare
  api_role text;
begin
  for api_role in
    select rolname from pg_roles where rolname in ('anon', 'authenticated', 'service_role')
  loop
    execute format('revoke all on table mock_attempts from %I', api_role);
  end loop;
end;
$$;
