# Upper-Bound Difficulty Calibration Set

Reviewed anchors for the hardest items observed in the corpus. Used to calibrate the `upper_bound_hard` difficulty band and to set the ceiling for advanced practice.

## Why This Set

Difficulty in the Open Exam comes from a mix of long stems, dense data, multi-statement select-all, and deep mechanism perturbation. Two distinct year clusters carry the upper-bound signal:

- 2016 and 2017: peak select-all and long-stem pressure (Late stage).
- 2020 and 2021: long-stem and figure-heavy single-answer pressure (Recent stage).

Use this set when checking whether an originally generated question reaches the upper end of difficulty rather than the median.

## Selection Rules

A candidate must:

- Live in 2016, 2017, 2020, or 2021 (other years allowed only with explicit reviewer justification).
- Carry at least two of: `data_figure_table`, `roman_statements`, `experimental_control`, `select_all_multi_answer`, `quantitative_calculation`, `mechanism_perturbation`.
- Have a reviewed `manual_status`. Directional tags alone do not qualify.

Note that select-all is essentially absent from parsed 2019-2024 files, so 2020-2021 entries should not over-rely on the select-all tag.

## Records

```yaml
question_id: YYYY-QNN
year: YYYY
number: NN
stage: Late|Recent
source_markdown: raw/markdown/YYYY/YYYY_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/YYYY/{YYYY_,}answer_key.json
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
  - ...
difficulty_band: upper_bound_hard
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
calibration_note: "Paraphrased one-line description focused on what makes this upper-bound."
manual_status: needs_review
```

### Reviewed Records

_None yet. Populate after `gold-stratified-sample.md` proves the schema._

## What This Set Is Not

- Not a list of low-quality or trick items. Difficulty here means well-constructed but demanding.
- Not a quota for how many hard items advanced practice should contain. It is a calibration tool, not a target distribution.
