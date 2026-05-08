# Data, Figure, And Table Reasoning

| Field | Value |
| --- | --- |
| Tag | `data_figure_table` |
| Total questions | 159 |
| Share of corpus | 14.7% |

| Stage | Share |
| --- | --- |
| Early | 8.8% |
| Middle | 11.6% |
| Late | 18.4% |
| Recent | 19.9% |

Source: `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md`.

## What The Student Must Do

Extract a quantitative or qualitative claim from a non-text artifact and combine it with biological mechanism to choose the answer. The figure is rarely decorative; it usually carries the load-bearing fact.

## Subtypes

| Subtype | Distinguishing cue |
| --- | --- |
| Graph reading | Continuous axes; trend, slope, threshold inference. |
| Table lookup | Categorical rows/columns; cross-reference and arithmetic. |
| Experimental comparison | Treatment vs control panels; ask which mechanism is supported. |
| Gel/blot interpretation | Discrete bands; ask which species is present, missing, or shifted. |
| Pedigree/cladogram reading | Tree topology; ask for inheritance mode or relationship. |
| Physiological trace | Time series of pressure, voltage, or concentration. |

## Failure Modes

- Misreading axis units (log, linear, semi-log).
- Treating ordinal categories as continuous.
- Ignoring the control panel.
- Picking the visually largest band without checking the molecular target.
- Inferring causation from correlation when the figure only shows association.

## Typical Topic Pairings

- `cardiovascular_respiratory_renal` (15 of 89, 17%)
- `population_community_ecology_biodiversity` (14 of 47, 30%)
- `plant_tissues_xylem_phloem_water_transport` (10 of 56, 18%)
- `phylogeny_cladograms_systematics` (9 of 22, 41%)
- `pedigrees_inheritance_modes` (8 of 19, 42%)

The strongest pairings are pedigrees and phylogenies (figure-as-question) followed by ecology data and pressure/flow physiology.

## Generation Constraints

- Use paraphrased figures only. Do not copy official traces.
- Vary axis units and scales when reusing a recognizable figure shape.
- For each subtype, define the load-bearing fact in a comment so the figure cannot be replaced by a textual sentence.

## Calibration Anchors

| Question | Subtopic | Subtype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |
