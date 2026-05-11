# 100-Question Mastery Review Report

Generated: 2026-05-11

This report reviews the model-produced mastery notes for the 100-question pilot under `wiki/usabo-open-exam/mastery-reviews/pilot-100/`. It is a decision report, not a final student-facing learning product.

## Executive Decision

The pilot is ready for a consolidation pass, but not ready for direct student use.

Current state:

- All 100 pilot questions have validated Codex, Gemini, and Claude mastery-note drafts.
- 79 questions have clean three-model signals: all models use `student_use: mastery`, all agree with the key, and no model recommends `needs_human_review`.
- 21 questions need human review before any student-ready note is created.
- The raw model outputs should remain audit artifacts. Do not hand-edit them to "fix" statuses or wording; create a consolidated reviewed layer instead.

Recommended next step:

1. Build a consolidation layer that reads all three model drafts per question.
2. Normalize legacy model labels such as Gemini's `drafted`.
3. Emit a human-review queue and a candidate consolidated note for each safe question.
4. Human-review high-risk questions before exposing them to Cindy.

## Status Taxonomy

There are two different status concepts. They should not be mixed.

### `student_use`

`student_use` answers: "Can this official question safely be used as a mastery-practice item?"

| Value | Meaning | Student-facing use |
| --- | --- | --- |
| `mastery` | The item appears usable as a clean learning/practice question if the explanation is accepted. | Eligible after human review. |
| `calibration_only` | The item is useful for exam-style calibration, trap analysis, or answer-key auditing, but is not clean enough for mastery practice yet. | Do not present as a normal practice item. |
| `excluded` | The item is disregarded, biologically unsafe, or otherwise unsuitable as a clean anchor. | Do not use for mastery practice. |

### Mastery Note Lifecycle

The design uses lifecycle status for the note itself:

| Value | Meaning |
| --- | --- |
| `drafted` | A model or script produced a draft. This is not a quality judgment. |
| `model_reviewed` | One or more model outputs passed schema validation. |
| `human_reviewed` | A human checked the answer, explanation, hints, and similar-question links. |
| `student_ready` | A human accepted the note for Cindy-facing use. |

Important correction: a model should not declare a note `student_ready`. That label requires human review.

### Model Recommendation Status

The current raw outputs use `recommended_mastery_status`. This field was introduced by the prompt and is a model recommendation, not final truth.

Existing raw values:

| Value | Interpretation |
| --- | --- |
| `student_ready` | Legacy model recommendation meaning "looks clean"; should be normalized to `ready_for_human_review`, not accepted literally. |
| `drafted` | Legacy Gemini label meaning "draft exists"; in practice, most Gemini `drafted` items are otherwise clean. |
| `needs_human_review` | Model saw a key, biology, image, wording, or reasoning risk. |
| `calibration_only` | Model recommends non-student use because the item is irregular or unsafe. |
| `excluded` | Model recommends excluding the item from mastery use. |

Prompt fix applied after this review:

- Future prompts remove `drafted`.
- Future prompts remove model-level `student_ready`.
- Future prompts ask models to use `ready_for_human_review`, `needs_human_review`, `calibration_only`, or `excluded`.

## Coverage

| Model | Raw packs | Documents | Missing packs | Schema validation |
| --- | ---: | ---: | --- | --- |
| Codex | 20 | 100 | None | Pass |
| Gemini | 20 | 100 | None | Pass |
| Claude | 20 | 100 | None | Pass |

All 100 questions now have three-model coverage.

## Model Output Profiles

### Codex

Counts:

- `student_use`: 84 mastery, 14 calibration-only, 2 excluded.
- `recommended_mastery_status`: 80 student-ready, 13 calibration-only, 5 needs-human-review, 2 excluded.
- `answer_check.agrees_with_key`: 91 true, 7 uncertain, 2 false.
- Similar-question links: 81 total links across 80 documents.
- Documents with uncertainties: 21.

Assessment:

- Strongest source for structured student-facing notes and similar-question candidates.
- Most aggressive about declaring notes ready.
- Overproduces similar-question links because the original prompt pushed models to include links when related items were visible.
- Best used as the first draft of explanations and candidate relationship graph, not as final authority.

Main risk:

- Codex tends to follow the official key unless the issue is obvious. It should be checked against Gemini/Claude on answer-key disputes.

### Gemini

Counts:

- `student_use`: 89 mastery, 8 calibration-only, 3 excluded.
- `recommended_mastery_status`: 51 student-ready, 38 drafted, 8 calibration-only, 3 excluded.
- `answer_check.agrees_with_key`: 94 true, 3 uncertain, 3 false.
- Similar-question links: 9 total links across 9 documents.
- Documents with uncertainties: 25.

Assessment:

- Most conservative about readiness.
- Often gives longer correct-answer explanations than Codex.
- Weakest source for similar-question association; it should not drive the relationship graph alone.
- The 38 `drafted` labels are mostly a prompt artifact, not a sign that the content is unusable.

Can we fix Gemini's `drafted`?

- Do not edit Gemini raw YAML. It is an audit artifact.
- In consolidation, map Gemini `drafted` to `ready_for_human_review` when the item has no answer-key, image, or ambiguity risk.
- The prompt has been fixed so future Gemini runs should not emit `drafted`.
- Regenerating all Gemini notes is not necessary solely because of `drafted`.

Gemini `drafted` breakdown:

- 38 total Gemini `drafted` items.
- All 38 agree with the key.
- 31 also have Codex and Claude recommending clean/student-ready-style treatment.
- 7 have non-ready signals from Codex or Claude and should stay in the human-review queue.
- 10 have Gemini uncertainties; these should be read during consolidation, but most are not severe enough to force regeneration.

`drafted` items that need special attention:

| Question | Why |
| --- | --- |
| `2008-Q44` | Official OR-answer irregularity; keep calibration-only unless human accepts one clean interpretation. |
| `2021-Q16` | Image-dependent plant anatomy; Codex marks calibration-only and Claude needs human review. |
| `2016-Q16` | Image-dependent plant transport/anatomy; Codex and Claude flag review. |
| `2024-Q38` | Image-dependent pedigree probability; Codex and Claude flag review. |
| `2020-Q14` | Plant hormone/callus interpretation; Codex requests human review. |
| `2009-Q48` | Figure/trend interpretation; Codex requests human review. |
| `2010-Q44` | Polygenic calculation disagreement; Claude disputes key. |

### Claude

Counts:

- `student_use`: 88 mastery, 10 calibration-only, 2 excluded.
- `recommended_mastery_status`: 84 student-ready, 9 needs-human-review, 5 calibration-only, 2 excluded.
- `answer_check.agrees_with_key`: 92 true, 5 uncertain, 3 false.
- Similar-question links: 27 total links across 25 documents.
- Documents with uncertainties: 27.

Assessment:

- Strongest source for answer-key and biological ambiguity detection.
- Often gives the clearest reason when an item should remain `calibration_only`.
- More conservative than Codex on biology/key safety, less conservative than Gemini on status labels.
- Useful as the main skeptic model during consolidation.

Main risk:

- Claude sometimes wraps YAML in Markdown fences. This affected generation but was recoverable from logs. The validated raw files are clean.

## Cross-Model Synthesis

No single model should own the final student note. The three outputs are useful in different parts of the pipeline.

| Workstream | Best evidence source | Why | Consolidation rule |
| --- | --- | --- | --- |
| Answer-key safety | Claude plus Gemini | They raised more biology/key ambiguity than Codex. | Any model disagreement with the key should push the item into human review. |
| First explanation draft | Codex or Claude | Codex is structured and concise; Claude is often clearer on biological causality. | Pick the clearer explanation per question, then check against the other two models. |
| Distractor analysis | Gemini plus Codex | Gemini often writes fuller answer-choice explanations; Codex is easier to convert into student notes. | Merge only explanations that are consistent with the accepted answer-key decision. |
| Hint ladder | Codex | Codex most consistently follows the light-to-near-solution structure. | Keep hints, but remove hints that leak the letter too early. |
| Transfer/generalization note | Claude plus Gemini | Claude gives stronger reasoning patterns; Gemini often gives more explicit recognition cues. | Require the final note to name the solving move, not just the biology topic. |
| Similar-question graph | Claude-reviewed Codex candidates | Codex has coverage; Claude has more selective links. | Use Codex links as candidates, but accept only links with concrete transfer value. |
| Readiness label | Human consolidation only | Raw `student_ready` and `drafted` are model recommendations, not workflow state. | Normalize model labels, then assign final lifecycle status after review. |

Decision implication:

- Start consolidation with the 79 clean-signal questions because they can produce the fastest student value.
- Review the 13 high-risk questions separately before they enter any mastery queue.
- Do not spend model budget regenerating all notes now; spend effort on consolidation, status normalization, and link review.

## Safe First Tranche

79 questions have a clean three-model signal:

- all three models use `student_use: mastery`,
- all three models agree with the key,
- no model recommends `needs_human_review`.

These are the best first candidates for consolidated mastery notes. They still need human review before `student_ready`, but the review can be lighter than the high-risk queue.

Examples from this tranche include:

```text
2003-Q05
2004-Q11
2005-Q01
2006-Q02
2010-Q01
2014-Q14
2016-Q36
2019-Q06
2020-Q39
2021-Q01
2022-Q08
2024-Q02
```

Recommended handling:

- Use Codex or Claude as the base explanation, whichever is clearer.
- Use Gemini as a second explanation check.
- Add only reviewed similar-question links.
- Promote to `student_ready` only after a human confirms the final note.

## High-Risk Human Review Queue

These questions should be reviewed before consolidation writes a student-facing note.

| Question | Primary risk | Model signal | Recommended action |
| --- | --- | --- | --- |
| `2016-Q41` | Official key likely conflicts with neutral-theory math. | Gemini and Claude choose `A`; Codex follows official key `B`. | Human should recalculate and likely mark calibration-only or answer-key issue. |
| `2009-Q45` | Conditional probability dispute. | All three models choose `D` and mark key disagreement. | Human should verify whether the official key omitted the probability of having a son. |
| `2010-Q35` | Multi-answer/key incompleteness. | Models agree official key may omit another incorrect statement. | Human should decide whether this is calibration-only or usable as a multi-answer trap example. |
| `2019-Q05` | Biochemical pathway/figure dependence. | Codex/Claude follow or tolerate key `B`; Gemini argues `D`. | Human should inspect original figure/pathway before student use. |
| `2010-Q44` | Polygenic calculation disagreement. | Codex/Gemini follow key `C`; Claude argues `D`. | Human should redo the additive-trait calculation. |
| `2018-Q11` | Plant hormone receptor logic ambiguity. | Models mark calibration-only or excluded. | Keep out of normal mastery until human resolves canonical ethylene-signaling interpretation. |
| `2021-Q36` | Tetrad wording/interpretation risk. | Models flag wording or figure dependence. | Human should inspect image and decide if the wording is safe. |
| `2013-Q10` | Growth-efficiency biology concern. | Models accept key cautiously but note biological burden ambiguity. | Keep calibration-only until reviewed. |
| `2016-Q16` | Image-dependent plant anatomy/transport. | Codex calibration-only; Claude needs human review. | Inspect image before deciding mastery use. |
| `2024-Q38` | Image-dependent pedigree probability. | Codex calibration-only; Claude needs human review. | Inspect pedigree before deciding mastery use. |
| `2013-Q33` | Missing local answer key. | All models choose `C` but mark key uncertainty. | Recover official key or keep calibration-only. |
| `2007-Q14` | Officially disregarded. | All models exclude. | Keep excluded. |
| `2011-Q08` | Officially disregarded. | All models exclude. | Keep excluded. |

## Selected-Answer Disagreement Review

Raw selected-answer disagreements occur in 13 questions.

Formatting-only or expected irregularities:

- `2007-Q14`: disregarded item.
- `2009-Q21`: OR-answer formatting.
- `2010-Q01`: multi-answer formatting.
- `2010-Q04`: multi-answer formatting.
- `2010-Q25`: all-options formatting.
- `2011-Q08`: disregarded item.
- `2014-Q14`: true-statement formatting.
- `2016-Q36`: multi-answer formatting.

Content-bearing disagreements:

- `2010-Q35`
- `2010-Q44`
- `2013-Q10`
- `2016-Q41`
- `2019-Q05`

The content-bearing disagreements should be the first manual review batch.

## Similar-Question Association Review

The association graph is not ready to show to Cindy.

Observed behavior:

- Codex proposed 81 links across 80 documents.
- Gemini proposed 9 links across 9 documents.
- Claude proposed 27 links across 25 documents.

Interpretation:

- Codex over-linked because the original prompt encouraged at least one link when a related item was visible.
- Gemini under-linked; it should not be used as evidence that few relationships exist.
- Claude is moderate and often has better reasons, but coverage is incomplete for graph-building.

Prompt fix applied:

- Future prompts cap model suggestions at two links.
- Future prompts explicitly allow `similar_questions: []`.
- Future prompts require transfer usefulness, not broad topical similarity.

Consolidation rule:

- Use all model links only as candidates.
- Reject broad links whose reason is only "same topic".
- Prefer links that help practice transfer: same reasoning move, same misconception, same data/figure skill, or same archetype.
- Human review is required before a link is shown to Cindy.

## Recommended Next Step

Do not regenerate all model outputs now.

Instead:

1. Build a consolidation script/report that reads the three raw model notes per question.
2. Normalize legacy `student_ready` and `drafted` model recommendations into `ready_for_human_review`.
3. Emit a high-risk queue and a safe-first queue.
4. For safe-first questions, merge the best explanation, hint ladder, distractor analysis, and transfer note.
5. For high-risk questions, preserve model disagreement and require human decision before any student-facing output.

Implementation target:

```text
wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-report.md
```

Minimum consolidation outputs:

- final candidate `student_use`,
- answer-key safety state,
- chosen base model for explanation,
- model disagreement summary,
- candidate similar-question links,
- human-review priority,
- whether the item can proceed toward `student_ready`.

## Policy Decision

For this pilot, treat model outputs as evidence, not final product.

- Raw model `student_ready` means "model thinks clean"; it does not mean Cindy should see it.
- Raw Gemini `drafted` means "draft exists"; it should not block consolidation by itself.
- `student_ready` should exist only after human review of a consolidated note.
- `calibration_only` and `excluded` should be respected until explicitly overridden by human review.
