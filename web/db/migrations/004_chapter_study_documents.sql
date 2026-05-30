create table if not exists chapter_study_documents (
  chapter_id text not null references chapters(id) on delete cascade,
  document_id text not null,
  kind text not null check (kind in ('essentials', 'concept', 'misconceptions')),
  title text not null,
  summary text not null,
  body_markdown text not null,
  position integer not null,
  updated_at timestamptz not null default now(),
  primary key (chapter_id, document_id)
);

create index if not exists chapter_study_documents_chapter_kind_idx
  on chapter_study_documents(chapter_id, kind, position);
