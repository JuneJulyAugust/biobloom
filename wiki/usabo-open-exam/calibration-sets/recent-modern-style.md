# Recent Modern-Style Calibration Set

Reviewed Recent-stage anchors that represent modern single-answer Open Exam style: figures, Roman statements, biomedical and lab contexts.

## Why This Set

Recent items determine how advanced practice should look and feel. Older stages are still useful for stable templates, but only Recent reflects the format pressure students face today: single-answer A-E with figure density, Roman statements, and embedded lab contexts.

Default years for sourcing:

- 2023 and 2024 for shorter modern single-answer items.
- 2020 and 2021 for long-stem and dense-data variants of the modern style.
- 2022 for mixed pressure where Roman items and figures both appear.
- 2019 only after the question-count audit resolves (47 vs 50 expected).

## Selection Rules

Each candidate must:

- Live in 2019-2024.
- Carry at least one of `data_figure_table`, `roman_statements`, or a lab/biomedical context.
- Be classifiable into a subtopic listed in [../schema.md](../schema.md). New subtopic slugs require an audit-queue entry before use.
- Have an answer key in `raw/markdown/{year}/answer_key.json` or be flagged in `audit-queue.md`.

## Records

```yaml
# Template per included question
question_id: YYYY-QNN
year: YYYY
number: NN
stage: Recent
source_markdown: raw/markdown/YYYY/YYYY_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/YYYY/answer_key.json
answer_key: pending
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars:
  - ...
subtopics:
  - ...
reasoning_tags:
  - ...
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes:
  - ...
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "Paraphrased one-line description, focused on what makes this Recent-style."
manual_status: needs_review
```

### Reviewed Records

_None yet. Populate after `gold-stratified-sample.md` proves the schema._

## Out Of Scope

- Pre-2019 items (use [upper-bound-difficulty.md](upper-bound-difficulty.md) for hard 2016-2018 items).
- Items that test format pressure but not modern context. Format alone does not qualify a question for this set.
