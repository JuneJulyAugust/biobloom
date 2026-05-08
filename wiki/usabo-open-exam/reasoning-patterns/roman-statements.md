# Roman Statements And Multi-Statement Items

| Field | Value |
| --- | --- |
| Tag | `roman_statements` |
| Total questions | 53 |
| Share of corpus | 4.9% |

| Stage | Share |
| --- | --- |
| Early | 2.5% |
| Middle | 3.2% |
| Late | 4.8% |
| Recent | 8.8% |

Source: `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md`.

## What The Student Must Do

Evaluate two to four independent statements (often labelled I, II, III, IV) and choose the answer option that selects the correct combination. Each statement is a small claim the student must judge true or false.

## Why Recent Cares

Roman statements are the fastest-growing difficulty signal in Recent. They preserve a single-answer format while raising cognitive load: getting four out of four right requires both content mastery and careful elimination.

## Failure Modes

- Answering on the first true statement without testing the others.
- Treating ambiguous statements as true by default.
- Picking a combination because one wrong statement is excluded, without checking that all included statements are right.
- Forgetting that "I and III" can be correct when II is genuinely false.

## Subtypes

| Subtype | Distinguishing cue |
| --- | --- |
| Mechanism statements | Each claim asserts a step in a pathway. |
| Comparison statements | Statements compare two species, conditions, or treatments. |
| Probability statements | Each claim is a separate quantitative assertion. |
| Definition statements | Each claim restates a term differently; one is subtly wrong. |

## Typical Topic Pairings

- Recent items in `mendelian_genetics_probability` use Roman items for compound probability scenarios.
- Plant water-potential and source-sink items use Roman items for multi-tissue claims.
- Immunology and method-choice items use Roman items to mix overlapping but non-equivalent claims.

## Generation Constraints

- Each statement must be independently testable; avoid statements that are restatements of one another.
- Provide at least two answer options that share two of three statements so partial knowledge does not cleanly select a unique answer.
- Calibrate statement difficulty so the item rewards careful reading, not arbitrary guessing.

## Calibration Anchors

| Question | Subtopic | Subtype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |
