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
- `source_anchors` defaults to `pending` until the [Concept Wiki](../../../docs/concept-wiki-design.md) is wired in.

## Records

Records below link to private full-text per-question records under `../questions/`. Final calibration notes on aggregate pages should stay paraphrased even though the linked question pages include full official text.

```yaml
# Template, copy and fill per question
question_id: YYYY-QNN
year: YYYY
number: NN
stage: Early|Middle|Late|Recent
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
  - single_answer
difficulty_band: ...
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
calibration_note: "Paraphrased one-line description of what the question is calibrating."
manual_status: needs_review
```

## Initial Review Batch 1

This batch is intentionally small. It stresses unclassified questions, answer-key irregularities, all four stages, Recent style, and upper-bound difficulty before scaling to the full corpus.

| Question | Why selected | Review target |
| --- | --- | --- |
| [2003-Q05](../questions/2003/Q05.md) | Unclassified Early item | assign subtopic for DNA base-composition calculation |
| [2004-Q17](../questions/2004/Q17.md) | Unclassified Early item | decide whether biosystematics/evolution vocabulary needs a subtopic |
| [2004-Q36](../questions/2004/Q36.md) | Unclassified Early ecology item | assign ecology or ecosystem subtopic |
| [2004-Q43](../questions/2004/Q43.md) | Unclassified Early plant item | assign plant growth/development subtopic |
| [2005-Q01](../questions/2005/Q01.md) | Unclassified biotech-style item | test modern-method vocabulary gap on older item |
| [2005-Q07](../questions/2005/Q07.md) | Unclassified with negation trap | test negation plus origin-of-life classification |
| [2006-Q02](../questions/2006/Q02.md) | Unclassified quantitative/molecular item | test calculation vs biomolecule chemistry tagging |
| [2006-Q24](../questions/2006/Q24.md) | Unclassified long physiology/behavior item | test cross-topic classification |
| [2007-Q14](../questions/2007/Q14.md) | `disregarded` answer key status | normalize irregular answer handling |
| [2008-Q44](../questions/2008/Q44.md) | `or_answer` answer key status | normalize OR-answer handling |
| [2009-Q21](../questions/2009/Q21.md) | `or_answer` answer key status | compare OR-answer with normal calibration record |
| [2010-Q01](../questions/2010/Q01.md) | `multi_answer` key status | test select-all/multi-answer format tags |
| [2011-Q08](../questions/2011/Q08.md) | `disregarded` answer key status | second disregarded example |
| [2013-Q33](../questions/2013/Q33.md) | `missing` answer key status | answer-key audit and behavior/learning subtopic |
| [2014-Q14](../questions/2014/Q14.md) | ABC archetype and multi-answer key | calibrate plant reproduction/development archetype |
| [2016-Q36](../questions/2016/Q36.md) | Upper-bound Late difficulty | transcription/gene regulation plus experimental/data load |
| [2017-Q37](../questions/2017/Q37.md) | Upper-bound Late difficulty | lab methods, data interpretation, calculation |
| [2018-Q11](../questions/2018/Q11.md) | Modern plant-hormone style in Late stage | visual/experimental plant mechanism |
| [2019-Q06](../questions/2019/Q06.md) | Recent molecular-method style | RNAi/tool-selection calibration |
| [2020-Q39](../questions/2020/Q39.md) | Upper-bound Recent difficulty | long-stem experimental/cell-cycle item |
| [2021-Q02](../questions/2021/Q02.md) | Recent blot/lab-method anchor | western/nativePAGE style calibration |
| [2021-Q35](../questions/2021/Q35.md) | Upper-bound Recent difficulty | data plus Roman plus developmental reasoning |
| [2023-Q20](../questions/2023/Q20.md) | Short Recent physiology item | calibrate 2023-2024 shorter-stem reset |
| [2024-Q02](../questions/2024/Q02.md) | Recent figure/lab-method item | western blot reasoning and visual tag split |
| [2024-Q11](../questions/2024/Q11.md) | Recent plant-hormone figure item | plant hormone plus visual/experimental reasoning |

### Reviewed Records

_None yet. Add records below this line as review proceeds. Keep a blank line between YAML blocks._

## Reviewer Sign-Off

| Reviewer | Records reviewed | Date | Notes |
| --- | --- | --- | --- |
| _pending_ | | | |

A record reaches `validated` only after two reviewers agree on subtopic, reasoning tags, difficulty band, and archetype.
