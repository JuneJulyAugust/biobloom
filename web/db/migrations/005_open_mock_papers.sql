create table if not exists open_mock_papers (
  year integer primary key,
  questions jsonb not null check (jsonb_typeof(questions) = 'array')
);
