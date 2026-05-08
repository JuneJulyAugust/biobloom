# Deep Audit of USABO Calibration Wiki (2026-05-08)

This audit reviews the USABO Calibration Wiki against the full suite of analysis reports, including the `open_exam_analysis_gemini.md` and `open_exam_analysis_claude.md` files.

## 1. Missing Conclusions from Analysis Files
- **Beyond Campbell Biology:** The `open_exam_analysis_gemini.md` report explicitly states that *Campbell Biology* is insufficient for the modern exam, recommending *Alberts*, *Vander's*, and *Raven*. The wiki design and `schema.md` solely rely on `campbell_links`, completely missing the conclusion that modern USABO anchors require advanced textbooks.
- **Stem Length Collapse (2023-2024):** Claude's analysis identifies a dramatic drop in stem length from ~119 words (2020-2021) back down to ~66-69 words in 2023-2024, despite retaining modern difficulty. The `stages/recent-2019-2024.md` page misses this crucial nuance for generating accurate contemporary practice sets.
- **Integrated Systems & Cross-Domain Load:** Gemini highlights that modern questions integrate anatomy, signaling, and pharmacology within single stems. While the wiki has a `cross_topic_integration` tag, it lacks a dedicated structural explanation of *how* these domains are fused in recent exams.
- **Spatial & Visual Literacy:** Gemini emphasizes the ability to identify structures in light/electron micrographs, cross-sections, and embryos. The wiki's `data-figure-table.md` focuses strictly on graphs, tables, and blots, omitting purely spatial/visual interpretation.
- **Select-All Obsolescence:** Claude points out that "select all that apply" is effectively dead in the 2019-2024 window, and its cognitive load was entirely transferred to complex Roman numeral combination items. This shift in the *mechanism of difficulty* is understated in the wiki.

## 2. Contradictions
- **Difficulty Modeling:** The wiki (`schema.md`) uses four flat difficulty bands (`core_recall`, `applied_medium`, `modern_medium`, `upper_bound_hard`). This contradicts Claude's finding that difficulty is a 5-axis vector (R: Recall, C: Conceptual, D: Data, E: Experimental, I: Integration). A flat band obscures *why* a question is hard.
- **Stage Framework vs. Tooling:** The wiki operates on a 4-stage model (Early, Middle, Late, Recent), but the underlying analysis scripts (`generate_consolidated_subtopic_analysis.py`) are hardcoded for 3 stages (2003-2018). This creates a structural contradiction where the data pipeline cannot actually generate the metrics the wiki relies on for the "Recent" stage without crashing.

## 3. Places Where the Wiki Overclaims
- **Archetype Completion:** The wiki claims in `index.md` that "First-pass archetype pages" are built. However, pages like `molecular-tool-selection.md` have empty calibration anchors (`pending review`). The wiki overclaims its structural readiness because the archetypes are currently theoretical and unanchored to specific exam items.
- **Taxonomy as Ground Truth:** The wiki relies heavily on the keyword-generated subtopic ranks. However, Claude explicitly warns that the keyword taxonomy lags significantly behind modern vocabulary (e.g., missing Cre-Lox, lipid nanoparticles, NativePAGE). The wiki overclaims the precision of its topic distributions for the `Recent` stage.

## 4. Missing High-Yield Question Patterns (Archetypes & Reasoning)
- **Distractor Families:** Claude identifies highly specific distractor traps (e.g., Vocabulary swap, Direction reversal, Half-mechanism, Scope-wrong). The wiki only has `negation-trap.md` and misses the broader, highly actionable distractor taxonomy necessary for generating good practice questions.
- **Spatial/Micrograph Interpretation:** Questions requiring visual identification of anatomical cross-sections or cellular micrographs (distinct from data/graph reading).
- **Pathway Directionality / Inverse Problems:** The cognitive pattern of drawing a directed graph for a cascade and solving the "inverse problem" (what happens if step 3 is blocked).
- **Clinical & Pathogen Narrative Skins:** The modern pattern of wrapping core biological mechanisms in specific clinical scenarios (e.g., SARS-CoV-2 mutations, Ebola persistence, named genetic diseases).
- **Advanced Phylogenetics:** The shift from basic taxonomy to molecular clocks and nucleotide diversity data interpretations.

## 5. Places Where Content Should Be Moved
- **Move Distractor Taxonomy to a Dedicated Page:** Claude's §4.2 (Distractor taxonomy) is high-yield for practice generation and should be extracted into a new page: `wiki/usabo-open-exam/reasoning-patterns/distractor-taxonomy.md`.
- **Extract Solving Strategies:** The specific algorithms for solving exams (e.g., "The 1-Minute Rule", testing pedigrees for autosomal recessive first, drawing directed graphs) found in Gemini §5 and Claude §6 should be moved into a new `wiki/usabo-open-exam/strategies/` directory or `methodology.md`.
- **Split Visual vs. Data Reasoning:** `reasoning-patterns/data-figure-table.md` is overloaded. It should be split into `quantitative-data-interpretation.md` (graphs, tables, traces) and `visual-spatial-reasoning.md` (micrographs, cross-sections, gels/blots).
- **Formalize the 5-Axis Rubric:** Claude's R/C/D/E/I rubric should be moved into `schema.md` to replace or augment the flat `difficulty_band` string, providing a multi-dimensional difficulty signature for practice generation.