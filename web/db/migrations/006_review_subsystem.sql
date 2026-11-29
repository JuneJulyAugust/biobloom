create table if not exists review_events (
  id bigserial primary key,
  student_id text not null,
  client_event_id text not null,
  session_id text,
  question_id text,
  lab_id text,
  step_id text,
  claim_id text,
  event_type text not null,
  selected_choice_ids text[] not null default '{}',
  correct boolean not null,
  independent boolean not null default true,
  hint_used boolean not null default false,
  confidence text,
  justification_kind text,
  relationship_kind text,
  content_version integer not null default 1,
  local_date text not null,
  created_at timestamptz not null default now(),
  unique (student_id, client_event_id)
);

create index if not exists review_events_student_date_idx
  on review_events(student_id, local_date desc, created_at desc);

create index if not exists review_events_student_question_idx
  on review_events(student_id, question_id, created_at desc);

create table if not exists review_states (
  student_id text not null,
  question_id text not null,
  status text not null,
  due_on text not null,
  interval_days integer not null default 1,
  independent_success_dates text[] not null default '{}',
  justified boolean not null default false,
  last_event_at timestamptz not null default now(),
  last_miss_date text,
  primary key (student_id, question_id)
);

create index if not exists review_states_student_due_idx
  on review_states(student_id, due_on, status);

create table if not exists review_sessions (
  id text primary key,
  student_id text not null,
  local_date text not null,
  day_type text not null,
  deck jsonb not null,
  cursor integer not null default 0,
  lab_runs jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (student_id, local_date)
);

-- Lock down fresh installations within the same transaction as table creation.
alter table review_events enable row level security;
alter table review_states enable row level security;
alter table review_sessions enable row level security;
