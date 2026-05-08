# Data, Figure, And Table Reasoning (Legacy Aggregate)

| Field | Value |
| --- | --- |
| Legacy aggregate tag | `data_figure_table` |
| Total questions | 159 |
| Share of corpus | 14.7% |

| Stage | Share |
| --- | --- |
| Early | 8.8% |
| Middle | 11.6% |
| Late | 18.4% |
| Recent | 19.9% |

Source: `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md`.

## Status

This page now serves as a hub for the legacy aggregate tag `data_figure_table`. Per the [audit dated 2026-05-08](../../../docs/audit/wiki-audit-deep-2026-05-08.md), the original page conflated two distinct competencies. The aggregate is preserved here because the keyword analysis CSV still uses it; new per-question records should prefer the split tags below.

| New tag | Page | Covers |
| --- | --- | --- |
| `quantitative_data_interpretation` | [quantitative-data-interpretation.md](quantitative-data-interpretation.md) | graphs, tables, traces, kinetics, dose-response |
| `visual_spatial` | [visual-spatial-reasoning.md](visual-spatial-reasoning.md) | micrographs, anatomical cross-sections, gels/blots, pedigree topology, cladogram topology, plasmid maps, pathway diagrams |

The split is justified because the two skills have different defenses: quantitative items reward unit/axis discipline, while visual-spatial items reward shape/position/topology recognition. Treating them as one tag obscures which skill a student is missing.

## Migration Note

Per-question records that still carry `data_figure_table` should be split into the two new tags during review. Migration tracked in [audit-queue.md](../audit-queue.md). Until the keyword pipeline is regenerated, this page remains the canonical place to read the aggregate stage shares.
