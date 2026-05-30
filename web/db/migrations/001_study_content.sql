create table if not exists chapters (
  id text primary key,
  number integer not null,
  title text not null,
  focus text not null,
  updated_at timestamptz not null default now()
);

create table if not exists questions (
  id text primary key,
  chapter_id text not null references chapters(id) on delete cascade,
  kind text not null check (kind in ('authored', 'official')),
  source_order integer not null,
  title text not null,
  prompt text not null,
  difficulty text not null,
  correct_choice_ids text[] not null,
  concept_ids text[] not null,
  explanation_plain_words text not null,
  explanation_core_rule text not null,
  explanation_answer text not null,
  read_more text[] not null,
  updated_at timestamptz not null default now(),
  unique (chapter_id, source_order)
);

create table if not exists question_choices (
  question_id text not null references questions(id) on delete cascade,
  choice_id text not null,
  label text not null,
  body text not null,
  position integer not null,
  primary key (question_id, choice_id)
);

create table if not exists question_hints (
  question_id text not null references questions(id) on delete cascade,
  position integer not null,
  title text not null,
  body text not null,
  primary key (question_id, position)
);

create table if not exists question_analysis_sections (
  question_id text not null references questions(id) on delete cascade,
  section_key text not null,
  title text not null,
  position integer not null,
  items jsonb not null,
  primary key (question_id, section_key)
);

create index if not exists questions_chapter_id_idx on questions(chapter_id);
create index if not exists question_choices_question_id_idx on question_choices(question_id);
create index if not exists question_hints_question_id_idx on question_hints(question_id);
create index if not exists question_analysis_sections_question_id_idx on question_analysis_sections(question_id);
