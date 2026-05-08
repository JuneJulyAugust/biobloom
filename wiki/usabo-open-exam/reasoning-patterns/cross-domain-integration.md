# Cross-Domain Integration

| Field | Value |
| --- | --- |
| Tag | `cross_topic_integration` |

Source: `raw/markdown/analysis/open_exam_analysis_gemini.md` §3B (Integrated Systems) and `raw/markdown/analysis/open_exam_analysis_claude.md` §3 (rubric axis I).

## What The Student Must Do

Combine two or more pillars or mechanism domains in a single stem to reach the answer. The signature of a Recent Open Exam item is rarely a single-pillar question; it asks the student to chain across domains within one paragraph.

Examples of typical fusion patterns:

- Anatomy + cell signaling + pharmacology: identify the effect of a neurotoxin inhibitor on the signal-transduction cascade of a neuromuscular junction.
- Genetics + molecular methods: interpret a paraphrased CRISPR screen to identify which gene in a pathway is responsible for a phenotype.
- Microbiology + immunology + drug mechanism: reason about resistance acquisition through plasmid transfer in a specific clinical scenario.
- Plant transport + endocrine analogue + environmental stress: predict water-flow changes under hormonal and abiotic perturbation.
- Cell cycle + cancer + experimental control: interpret a flow-cytometry panel to identify which checkpoint a drug engages.

## Why Recent Cares

Claude's rubric axis I (integration) is the axis most predictive of student score variance among the five axes (see [schema.md](../schema.md#difficulty_axes)). Single-pillar items with high recall load remain solvable; cross-domain items punish students who have memorized facts in isolation.

The 2014-2017 / 2020-2021 cluster shows the highest integration-axis scores (3.5+ composite). 2023-2024 partially walks integration back toward 1-2 pillars per stem (composite 2.9-3.1), but the modal Recent item still chains across pillars.

## Subtypes

| Subtype | Distinguishing cue |
| --- | --- |
| Mechanism-then-method | First half of stem describes biology; second half asks which technique resolves it. |
| Multi-pillar scenario | Single paragraph names anatomy, signaling, and pharmacology. |
| Method-result-mechanism | Figure or assay is given; question asks the underlying mechanism, not the method. |
| Genetics-then-physiology | Inheritance scenario whose phenotype consequences are physiological. |

## Failure Modes

- Solving the most familiar pillar first and ignoring the second.
- Treating the integration as redundant and answering on the first relevant clause.
- Missing that two domains independently constrain the answer.
- Picking an option that is correct under one pillar but contradicted by another.

## Generation Constraints

- Specify which two or more pillars the item must touch.
- Build at least one distractor that is correct in one pillar but wrong in another (a `scope_wrong` candidate).
- Avoid stems where the second pillar is decorative; the integration must be load-bearing.

## Calibration Anchors

| Question | Pillars | Subtype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Related Pages

- [distractor-taxonomy](distractor-taxonomy.md) — `scope_wrong` is the most common cross-domain trap.
- [clinical-pathogen-narrative](clinical-pathogen-narrative.md) — clinical skin is the most common surface format for cross-domain items.
