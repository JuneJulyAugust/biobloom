# Quantitative Data Interpretation

| Field | Value |
| --- | --- |
| Tag | `quantitative_data_interpretation` |
| Legacy aggregate tag | `data_figure_table` |

Source: `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md` reasoning-tag table; `raw/markdown/analysis/open_exam_analysis_claude.md` §6.3.

## What The Student Must Do

Extract a numeric or graphical signal from a figure or table and combine it with biological mechanism to choose the answer. The figure is rarely decorative; it usually carries the load-bearing fact.

This page covers numerical-data figures: graphs, tables, and physiological traces. Visual identification of structures (micrographs, cross-sections, gels/blots, pedigree topology, cladogram topology) is split out into [visual-spatial-reasoning.md](visual-spatial-reasoning.md).

## Stage Shares (Legacy Aggregate)

The legacy aggregate `data_figure_table` includes both quantitative and visual-spatial items:

| Stage | Share |
| --- | --- |
| Early | 8.8% |
| Middle | 11.6% |
| Late | 18.4% |
| Recent | 19.9% |

Source: `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md`. Per-axis split between quantitative and visual-spatial requires regenerating the keyword tags after the schema migration; tracked in [audit-queue.md](../audit-queue.md).

## Subtypes

| Subtype | Distinguishing cue |
| --- | --- |
| Graph reading | Continuous axes; trend, slope, threshold inference. |
| Table lookup | Categorical rows/columns; cross-reference and arithmetic. |
| Experimental comparison | Treatment vs control panels; ask which mechanism is supported. |
| Physiological trace | Time series of pressure, voltage, or concentration. |
| Kinetics or dose-response | Saturation, IC50, EC50 reading. |

## Failure Modes

- Misreading axis units (log, linear, semi-log).
- Treating ordinal categories as continuous.
- Ignoring the control panel.
- Inferring causation from correlation when the figure only shows association.
- Reading slope direction without checking axis orientation.

## Solving Procedure

From Claude's analysis (`open_exam_analysis_claude.md` §6.3):

1. Read the figure caption first, axes second, data third.
2. Identify control vs treatment before drawing any conclusion.
3. State the null: "What would the data look like if the proposed mechanism were wrong?"
4. Use sign of effect, not size. Multi-step calculations are usually decided by direction (greater / less / no change), not by precise numerics.
5. For "NOT-CONSISTENT-WITH" stems, articulate the predicted observation under each option; the answer is the option whose prediction does not match.

## Typical Topic Pairings

- `cardiovascular_respiratory_renal` (15 of 89 in subtopic, 17%)
- `population_community_ecology_biodiversity` (14 of 47, 30%)
- `plant_tissues_xylem_phloem_water_transport` (10 of 56, 18%)
- `mendelian_genetics_probability` (7 of 56, 12%)
- `microbiology_viruses_bacteria_pathogens` (7 of 53, 13%)
- `transcription_translation_gene_regulation` (7 of 23, 30%)
- `protein_structure_amino_acids_enzymes` (6 of 35, 17%)

The strongest pairings outside topology figures are ecology data, transport physiology, and molecular biology kinetics.

## Generation Constraints

- Use paraphrased figures only. Do not copy official traces.
- Vary axis units and scales when reusing a recognizable figure shape.
- For each subtype, define the load-bearing fact in a comment so the figure cannot be replaced by a textual sentence.

## Calibration Anchors

| Question | Subtopic | Subtype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Related Pages

- [visual-spatial-reasoning](visual-spatial-reasoning.md) for non-numerical figure interpretation.
- [quantitative-calculation](quantitative-calculation.md) for arithmetic on a stated formula without a figure.
- [data-figure-table](data-figure-table.md) — legacy aggregate stats.
