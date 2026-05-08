# Gold Stratified Sample

A reviewer-curated slice that proves the per-question schema before scaling per-question curation across all 1082 questions.

## Selection Rules

The sample must include, in priority order:

1. All 98 unclassified questions from `raw/markdown/analysis/data/open_exam_unclassified_questions.csv`.
2. At least one calibration anchor from every subtopic in the consolidated taxonomy, with sampling weighted by hit count so high-frequency subtopics get more anchors but rare ones still appear.
3. At least two representative items per stage (Early, Middle, Late, Recent).
4. Upper-bound difficulty anchors from 2016, 2017, 2020, and 2021 (see [upper-bound-difficulty.md](upper-bound-difficulty.md)).
5. Recent-style anchors from 2023 and 2024 (see [recent-modern-style.md](recent-modern-style.md)).
6. At least one example of each `answer_key_status` value: `normal`, `disregarded`, `or_answer`, `multi_answer`, `needs_verification`.

Do not curate the full corpus in this pass. The goal is a sample small enough to review in one sitting and broad enough to stress every schema field.

## Schema Validation Targets

While building the sample, confirm that:

- Every question receives at least one subtopic and at least one reasoning tag.
- `difficulty_band` distributes across all four bands.
- `archetype` is set or explicitly absent (not silently empty).
- `manual_status` advances from `needs_review` to `reviewed` within the sample, and ideally a subset reaches `validated` after a second pass.
- `campbell_links` defaults to `pending` until the [Concept Wiki](../../../docs/concept-wiki-design.md) is wired in.

## Records

Records below follow the schema in [../schema.md](../schema.md). Calibration notes are paraphrased; full stems are never copied.

```yaml
# Template, copy and fill per question
question_id: YYYY-QNN
year: YYYY
number: NN
stage: Early|Middle|Late|Recent
source_markdown: raw/markdown/YYYY/YYYY_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/YYYY/{YYYY_,}answer_key.json
include_full_text: false
knowledge_pillars:
  - ...
subtopics:
  - ...
reasoning_tags:
  - ...
format_tags:
  - single_answer
difficulty_band: ...
archetypes:
  - ...
campbell_links:
  - pending
calibration_note: "Paraphrased one-line description of what the question is calibrating."
manual_status: needs_review
```

### Reviewed Records

_None yet. Add records below this line as review proceeds. Keep a blank line between YAML blocks._

## Reviewer Sign-Off

| Reviewer | Records reviewed | Date | Notes |
| --- | --- | --- | --- |
| _pending_ | | | |

A record reaches `validated` only after two reviewers agree on subtopic, reasoning tags, difficulty band, and archetype.
