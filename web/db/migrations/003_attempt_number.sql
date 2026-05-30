-- Add attempt_number column for server-authoritative attempt sequencing.
-- Previously derived from COUNT(*) at read time, which is fragile if
-- attempts are ever deleted or re-imported.

alter table question_attempts
  add column if not exists attempt_number int;

-- Backfill existing rows: number attempts per (student, question) by submission time.
with numbered as (
  select
    id,
    row_number() over (
      partition by student_id, question_id
      order by submitted_at, id
    ) as computed_number
  from question_attempts
  where attempt_number is null
)
update question_attempts
set attempt_number = numbered.computed_number
from numbered
where question_attempts.id = numbered.id;

-- Enforce uniqueness and non-null going forward.
alter table question_attempts
  alter column attempt_number set not null;

create unique index if not exists question_attempts_student_question_attempt_number_idx
  on question_attempts(student_id, question_id, attempt_number);
