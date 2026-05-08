# Visual And Spatial Reasoning

| Field | Value |
| --- | --- |
| Tag | `visual_spatial` |
| Legacy aggregate tag | `data_figure_table` |

Source: `raw/markdown/analysis/open_exam_analysis_gemini.md` §4 (Spatial & Visual Literacy) and `raw/markdown/analysis/open_exam_analysis_claude.md` §5.7.

## What The Student Must Do

Identify a structure or topology directly from a non-numerical figure: light/electron micrograph, anatomical cross-section, embryonic stage, gel/blot, pedigree, or cladogram. The figure is not a graph; the load-bearing fact is *what is shown*, not *what value is plotted*.

This is a distinct competency from quantitative-data interpretation. Quantitative items reward unit/axis discipline; visual-spatial items reward shape, position, and topology recognition.

## Subtypes

| Subtype | Distinguishing cue |
| --- | --- |
| Light / electron micrograph | Recognize cell type, organelle, or tissue from the image. |
| Anatomical cross-section | Distinguish root vs stem, monocot vs dicot, tissue layers. |
| Embryonic stage | Identify cleavage, gastrulation, neurulation stage; locate germ layers. |
| Gel or blot interpretation | Read banding pattern; count bands; infer presence/absence/shift. |
| Pedigree topology | Identify affected vs carrier individuals; eliminate inheritance modes. |
| Cladogram topology | Identify sister taxa, monophyly, most-recent common ancestor. |
| Plasmid map | Identify cut sites, ORFs, origin of replication, selectable marker. |
| Pathway diagram | Identify nodes, edges, regulatory steps in a paraphrased map. |

## Failure Modes

- Calling tree distance "evolutionary time" rather than character change.
- Reading rotation around a node as topology change.
- Picking the largest or boldest band without checking molecular target.
- Confusing root vascular pattern with stem vascular pattern.
- Mismatching germ-layer derivatives in embryonic figures.
- Selecting a tissue based on color contrast rather than structural feature.

## Generation Constraints

- Use paraphrased figures only. Do not copy official traces or photos.
- For micrographs and cross-sections, define the load-bearing structural feature explicitly so the figure cannot be replaced by a sentence.
- For pedigrees and cladograms, vary topology so the answer requires actual reading, not pattern recall.
- For gels/blots, vary lane order and labelling between practice items.

## Typical Topic Pairings

- `phylogeny_cladograms_systematics` (cladogram and tree topology, see Claude §6.5).
- `pedigrees_inheritance_modes` (pedigree topology).
- `lab_methods_biotechnology_molecular_tools` (gels/blots/plasmid maps).
- `plant_tissues_xylem_phloem_water_transport` (stem/root cross-sections).
- `development_reproduction_embryology` (fate-map, germ-layer figures).
- `organelles_cytoskeleton_intracellular_trafficking` (micrographs).

## Calibration Anchors

| Question | Subtopic | Subtype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Related Pages

- [quantitative-data-interpretation](quantitative-data-interpretation.md) for graphs, tables, traces, and arithmetic-from-figure items.
- [data-figure-table](data-figure-table.md) — legacy aggregate stats covering both subtypes.
