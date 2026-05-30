alter table questions
  add column if not exists prompt_markdown text;

update questions
set prompt_markdown = prompt
where prompt_markdown is null;

alter table questions
  alter column prompt_markdown set not null;

alter table question_choices
  add column if not exists body_markdown text;

update question_choices
set body_markdown = body
where body_markdown is null;

alter table question_choices
  alter column body_markdown set not null;

create table if not exists question_attempts (
  id bigserial primary key,
  student_id text not null,
  question_id text not null references questions(id) on delete cascade,
  selected_choice_ids text[] not null,
  is_correct boolean not null,
  submitted_at timestamptz not null default now()
);

create index if not exists question_attempts_student_question_idx
  on question_attempts(student_id, question_id, submitted_at desc, id desc);

create index if not exists question_attempts_question_id_idx
  on question_attempts(question_id);
