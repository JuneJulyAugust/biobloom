# 100-Question Mastery Review Report

Generated: 2026-05-11

This report reviews the model-produced mastery notes for the 100-question pilot under `wiki/usabo-open-exam/mastery-reviews/pilot-100/`. Codex and Gemini were regenerated after the prompt update; Claude was intentionally not regenerated because its output quality was already acceptable and usage was constrained.

Selection update: use `consolidation-report.md` and `consolidation-scores.csv` for student subset selection. The older `student_use` and `recommended_mastery_status` fields are now treated as model evidence for the confidence score, not as the primary parent-facing decision system.

Practical threshold:

- `key_biology_confidence >= 0.85`: first core-practice subset.
- `0.65-0.84`: practice only with a visible caution note.
- `< 0.65`: do not use as normal mastery practice; keep for exam ambiguity or exclude.

## Executive Decision

The confidence-selection layer is now available, but the pilot is not direct student use yet.

Current state:

- All 100 pilot questions have validated Codex, Gemini, and Claude mastery-note drafts.
- Codex and Gemini now use the corrected recommendation vocabulary; Gemini no longer emits `drafted`.
- Claude remains the reference-quality skeptic output, but its legacy `student_ready` labels should still be normalized during consolidation.
- 72 questions have clean three-model signals: all models use `student_use: mastery`, all agree with the key, and no model recommends `needs_human_review`.
- 28 questions should enter the human-review queue before any student-facing note is created.
- `consolidation-report.md` and `consolidation-scores.csv` provide the simpler score-based selection layer.
- Raw model outputs should remain audit artifacts. Do not hand-edit model YAML to create final notes; write a consolidated reviewed layer.

Recommended next step:

1. Choose a `key_biology_confidence` threshold for the first student subset.
2. Use the existing model explanations, distractor analysis, hint ladders, and caution notes for that subset.
3. Keep lower-confidence questions as ambiguity examples or exclude them from the first practice set.
4. Rerun Gemini only later if we want model-authored confidence fields instead of derived confidence scores.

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

The current raw outputs use `recommended_mastery_status`. This field is a model recommendation, not final truth.

| Value | Interpretation |
| --- | --- |
| `ready_for_human_review` | Model thinks the note is clean enough for the consolidation/human-review step. |
| `student_ready` | Legacy Claude label meaning "model thinks clean"; normalize to `ready_for_human_review`, not final student readiness. |
| `needs_human_review` | Model saw a key, biology, image, wording, or reasoning risk. |
| `calibration_only` | Model recommends non-student use because the item is irregular or unsafe. |
| `excluded` | Model recommends excluding the item from mastery use. |

`drafted` is no longer accepted in new model output.

## Prompt Update Result

The prompt was updated before the Codex/Gemini rerun to address three concrete failure modes:

- Gemini used `drafted` as a readiness label.
- Gemini produced very short `reasoning_pattern` fields, often topic labels instead of solving moves.
- Codex overproduced similar-question links because the earlier prompt pushed models toward linking whenever a related item was visible.

Prompt changes:

- Models must never output `drafted` or model-level `student_ready`.
- Clean model drafts use `ready_for_human_review`.
- `reasoning_pattern` must be a complete solving-strategy sentence.
- Similar-question links are capped at two and must be high-precision transfer links.
- `similar_questions: []` is allowed when no strong transfer link is visible.
- Gemini receives extra guardrails to be decisive on status and operational in consolidation fields.
- A final schema self-check was added after Codex omitted `mastery_checklist` once during regeneration.

Observed result:

- Gemini `drafted` count dropped from 38 to 0.
- Gemini average `reasoning_pattern` length rose from 26.4 characters to 161.6 characters.
- Codex similar-question links dropped from 81 to 14, reducing broad over-linking.
- Gemini still under-links: only 2 similar-question links across 100 documents.

Conclusion:

- The prompt fixed Gemini's status and reasoning-pattern quality.
- Similar-question graph construction should not rely on raw model links alone. It should use model links as candidates plus a separate consolidation/retrieval pass over concepts, reasoning patterns, and misconceptions.

## Coverage

| Model | Raw packs | Documents | Missing packs | Schema validation | Regenerated in this pass |
| --- | ---: | ---: | --- | --- | --- |
| Codex | 20 | 100 | None | Pass | Yes |
| Gemini | 20 | 100 | None | Pass | Yes |
| Claude | 20 | 100 | None | Pass | No |

All 100 questions have three-model coverage.

## Model Output Profiles

### Codex

Counts:

- `student_use`: 83 mastery, 15 calibration-only, 2 excluded.
- `recommended_mastery_status`: 76 ready-for-human-review, 12 needs-human-review, 10 calibration-only, 2 excluded.
- `answer_check.agrees_with_key`: 95 true, 2 uncertain, 3 false.
- Similar-question links: 14 total links across 14 documents.
- Documents with uncertainties: 25.
- Average explanation length: 351.5 characters.
- Average reasoning-pattern length: 155.1 characters.
- Average generalization-note length: 189.7 characters.

Assessment:

- Codex improved materially as a consolidation source: it now uses the corrected status vocabulary and gives stronger reasoning-pattern sentences.
- It became much more conservative on similar-question links, which solves the earlier over-linking problem.
- It is now too sparse to be the only relationship-graph source.
- It flags more `needs_human_review` items than before, which lowers the safe-first count but gives a safer review queue.

Main risk:

- Codex still follows the official key on some disputed items, especially when the question has an official key but biological interpretation is contested.

### Gemini

Counts:

- `student_use`: 85 mastery, 13 calibration-only, 2 excluded.
- `recommended_mastery_status`: 80 ready-for-human-review, 13 needs-human-review, 5 calibration-only, 2 excluded.
- `answer_check.agrees_with_key`: 92 true, 3 uncertain, 5 false.
- Similar-question links: 2 total links across 2 documents.
- Documents with uncertainties: 23.
- Average explanation length: 434.6 characters.
- Average reasoning-pattern length: 161.6 characters.
- Average generalization-note length: 204.3 characters.

Assessment:

- The prompt fix worked for the two important Gemini issues: no `drafted` statuses and much deeper reasoning-pattern fields.
- Gemini is now the strongest source for detailed correct-answer explanations among the regenerated models.
- It is more decisive than before on answer-key disputes, which is useful for finding risky items.
- It remains the weakest source for similar-question association.

Main risk:

- Gemini now marks more items `needs_human_review` and identifies more key disagreements. That is useful for safety, but it means Gemini should be treated as a skeptical reviewer, not as the final authority.

### Claude

Counts:

- `student_use`: 88 mastery, 10 calibration-only, 2 excluded.
- `recommended_mastery_status`: 84 student-ready, 9 needs-human-review, 5 calibration-only, 2 excluded.
- `answer_check.agrees_with_key`: 92 true, 5 uncertain, 3 false.
- Similar-question links: 27 total links across 25 documents.
- Documents with uncertainties: 27.
- Average explanation length: 342.9 characters.
- Average reasoning-pattern length: 136.8 characters.
- Average generalization-note length: 219.2 characters.

Assessment:

- Claude remains the best balance of biological skepticism, explanation quality, and moderate similar-question association.
- Its raw `student_ready` labels are legacy output and must be normalized before any final workflow state is assigned.
- Because Claude output quality is already strong, skipping Claude regeneration was the right trade-off.

Main risk:

- Claude is still not final truth. For disputed questions, it is evidence to weigh against Codex, Gemini, the official key, and the original figure/text.

## Cross-Model Synthesis

No single model should own the final student note. The three outputs now have clearer roles.

| Workstream | Best evidence source | Why | Consolidation rule |
| --- | --- | --- | --- |
| Answer-key safety | Gemini plus Claude | They are more willing to challenge the key or mark uncertainty. | Any content-bearing key disagreement enters human review. |
| First explanation draft | Gemini or Codex | Gemini is fuller; Codex is structured and concise. | Choose the clearer explanation, then check against Claude. |
| Biological skepticism | Claude | Claude still gives the best compact ambiguity analysis. | Treat Claude cautions as high-priority review signals. |
| Hint ladder | Codex | Codex usually keeps the scaffold student-facing and progressive. | Keep only hints that do not reveal the answer letter too early. |
| Transfer/generalization note | Claude plus Gemini | Claude names reasoning patterns well; Gemini now gives operational recognition cues. | Require the final note to name the solving move, not just the topic. |
| Similar-question graph | Claude links plus reviewed Codex candidates | Claude is moderate; Codex now supplies fewer but cleaner candidates. | Use model links only as candidates; add a separate graph-building pass. |
| Readiness label | Human consolidation only | Model labels are evidence, not workflow state. | Assign final lifecycle status after review. |

Decision implication:

- Start consolidation with the 72 clean-signal questions.
- Treat the 28 risk-queue questions as a separate manual-review batch.
- Do not spend usage on rerunning Claude now.
- Do not regenerate all Codex/Gemini again; the next bottleneck is consolidation and human review, not raw model generation.

## Safe First Tranche

72 questions have a clean three-model signal:

- all three models use `student_use: mastery`,
- all three models agree with the key,
- no model recommends `needs_human_review`.

Examples from this tranche:

```text
2003-Q05
2003-Q35
2004-Q17
2004-Q21
2004-Q36
2004-Q38
2004-Q43
2005-Q01
2005-Q07
2006-Q02
2006-Q08
2006-Q17
2006-Q24
2008-Q31
2008-Q32
```

Recommended handling:

- Use Gemini or Codex as the explanation base.
- Use Claude as the ambiguity check.
- Add only reviewed similar-question links.
- Promote to `student_ready` only after a human confirms the consolidated note.

## Human-Review Queue

28 questions should be reviewed before consolidation writes a student-facing note:

```text
2004-Q11
2007-Q14
2007-Q44
2008-Q36
2008-Q44
2009-Q21
2009-Q45
2009-Q48
2010-Q25
2010-Q31
2010-Q35
2010-Q44
2010-Q48
2011-Q08
2013-Q10
2013-Q33
2016-Q16
2016-Q41
2018-Q11
2019-Q05
2020-Q14
2020-Q35
2021-Q05
2021-Q16
2021-Q35
2021-Q36
2024-Q11
2024-Q38
```

Highest-priority review items:

| Question | Primary risk | Model signal | Recommended action |
| --- | --- | --- | --- |
| `2016-Q41` | Official key likely conflicts with neutral-theory math. | Gemini and Claude choose `A`; Codex follows official key `B` but still flags review. | Human should recalculate and likely mark calibration-only or answer-key issue. |
| `2009-Q45` | Conditional probability dispute. | All three models mark key disagreement or calibration-only. | Human should verify whether the official key omitted the probability of having a son. |
| `2010-Q35` | Multi-answer/key incompleteness. | Codex and Gemini choose `B and E`; Claude remains uncertain around official `B`. | Human should decide whether this is calibration-only or usable as a multi-answer trap example. |
| `2010-Q44` | Polygenic calculation disagreement. | Codex/Gemini follow key `C`; Claude argues `D`. | Human should redo the additive-trait calculation. |
| `2019-Q05` | Biochemical pathway/figure dependence. | Codex and Claude are uncertain; Gemini marks key disagreement. | Inspect original figure/pathway before student use. |
| `2013-Q10` | Growth-efficiency biology concern. | Gemini chooses `A`; Codex/Claude choose `E`, but all flag caution. | Human should review original wording and decide if the item is safe. |
| `2010-Q25` | Multi-answer inclusion dispute. | Codex excludes `B`; Gemini/Claude include all options. | Human should inspect whether `B` is truly incorrect under the question wording. |
| `2018-Q11` | Plant hormone receptor logic ambiguity. | All models keep it out of clean mastery; Codex needs human review. | Keep calibration-only until canonical ethylene-signaling interpretation is resolved. |
| `2013-Q33` | Missing local answer key. | All models are uncertain or calibration-only. | Recover official key or keep calibration-only. |
| `2007-Q14` / `2011-Q08` | Officially disregarded. | Models exclude or treat as irregular. | Keep excluded. |

Lower-priority review items are mostly image-dependent, wording-dependent, or model-caution items:

```text
2004-Q11
2007-Q44
2008-Q36
2008-Q44
2009-Q21
2009-Q48
2010-Q31
2010-Q48
2016-Q16
2020-Q14
2020-Q35
2021-Q05
2021-Q16
2021-Q35
2021-Q36
2024-Q11
2024-Q38
```

## Selected-Answer Disagreement Review

Raw selected-answer disagreements occur in 13 questions.

Formatting-only or expected irregularities:

- `2009-Q21`: OR-answer formatting.
- `2010-Q01`: multi-answer formatting.
- `2010-Q04`: multi-answer formatting.
- `2014-Q14`: true-statement formatting.
- `2016-Q36`: multi-answer formatting.

Disregarded or irregular official items:

- `2007-Q14`
- `2011-Q08`

Content-bearing disagreements:

- `2010-Q25`
- `2010-Q35`
- `2010-Q44`
- `2013-Q10`
- `2016-Q41`
- `2019-Q05`

The content-bearing disagreements should be the first manual review batch.

## Similar-Question Association Review

The association graph is still not ready to show to Cindy.

Observed behavior after prompt update:

- Codex proposed 14 links across 14 documents.
- Gemini proposed 2 links across 2 documents.
- Claude proposed 27 links across 25 documents.

Interpretation:

- Codex no longer over-links, which is an improvement.
- Gemini still under-links despite the prompt guardrail.
- Claude remains the best raw model source for relationship candidates.
- The model-only graph is too incomplete for student use.

Consolidation rule:

- Use all model links only as candidates.
- Reject broad links whose reason is only topical.
- Prefer links that help practice transfer: same reasoning move, same misconception, same data/figure skill, or same archetype.
- Add a separate concept/reasoning-pattern retrieval pass to discover links the models missed.
- Human review is required before a link is shown to Cindy.

## Recommended Next Step

Build the consolidation report next. Do not regenerate Claude, Codex, or Gemini again unless a specific pack fails review.

Implementation target:

```text
wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-report.md
```

Minimum consolidation outputs:

- final candidate `student_use`,
- normalized model recommendation statuses,
- answer-key safety state,
- chosen base model for explanation,
- model disagreement summary,
- candidate similar-question links,
- human-review priority,
- whether the item can proceed toward `student_ready`.

## Policy Decision

For this pilot, treat model outputs as evidence, not final product.

- Raw model `student_ready` means "model thinks clean"; it does not mean Cindy should see it.
- Gemini `drafted` has been fixed in regenerated output; no normalization is needed for new Gemini files.
- Claude legacy `student_ready` should normalize to `ready_for_human_review`.
- `student_ready` should exist only after human review of a consolidated note.
- `calibration_only` and `excluded` should be respected until explicitly overridden by human review.
