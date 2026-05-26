# USABO Calibration Wiki Design

## 1. Purpose

The USABO calibration wiki is the first durable knowledge layer in BioBloom. It converts the 2003-2024 Open Exam Markdown corpus and first-round analysis into a structured, reviewable map of exam style, topic distribution, reasoning patterns, difficulty signals, and reusable problem archetypes.

The wiki should help future work answer:

- What does a real Open Exam question in this subtopic usually require?
- Which stage or year cluster best calibrates this style?
- What task forms raise difficulty?
- What distractors are realistic and diagnostic?
- Which Campbell concepts are needed to solve it?
- How can BioBloom generate an original variant without copying the official item?

This document describes the wiki structure and calibration workflow. The broader project proposal remains in [proposal.md](../proposal.md). The companion source-wiki and integration designs are [Concept Wiki Design](../campbell-wiki/concept-wiki-design.md) and [Calibration + Concept Wiki Design](calibration-concept-wiki-design.md).

---

## 2. Source Inputs

Primary source material:

- `raw/markdown/{2003..2024}`: converted Open Exam Markdown files, answer keys, and extracted images.
- `raw/markdown/analysis/open_exam_consolidated_subtopic_analysis.md`: consolidated prioritization memo.
- `raw/markdown/analysis/open_exam_analysis_claude.md`: mechanism-oriented practitioner analysis.
- `raw/markdown/analysis/open_exam_analysis_chatgpt.md`: question structure and trend analysis.
- `raw/markdown/analysis/open_exam_analysis_gemini.md`: broad exam-pattern summary.
- `raw/markdown/analysis/data/*`: CSV/JSON/JSONL data tables for subtopic summaries, reasoning tags, year counts, and unclassified questions.

Important caveats to preserve:

- The current taxonomy is keyword-based and directional.
- The analysis is strong enough for prioritization, not final ground truth.
- 2019 currently has 47 parsed questions and needs verification.
- 2013 has a known answer-key gap.
- Some years include disregarded questions, `OR` answers, or multi-answer keys.
- 98 questions remain unclassified and should become an explicit audit queue.

---

## 3. Wiki Location

The wiki lives at the project root, not under `docs/`, so design documents and the wiki itself can evolve independently:

```text
wiki/usabo-open-exam/
```

Recommended structure:

```text
wiki/usabo-open-exam/
  index.md
  methodology.md
  schema.md
  audit-queue.md
  questions/
    2003/
      Q01.md
      ...
  stages/
    early-2003-2008.md
    middle-2009-2013.md
    late-2014-2018.md
    recent-2019-2024.md
  years/
    2003.md
    ...
    2024.md
  subtopics/
    one page per subtopic in the consolidated analysis
  reasoning-patterns/
    data-figure-table.md
    experimental-control.md
    negation-trap.md
    roman-statements.md
    quantitative-calculation.md
  archetypes/
    hardy-weinberg-carrier-frequency.md
    pedigree-inheritance-mode.md
    mendelian-conditional-probability.md
    linkage-recombination-map.md
    abc-flower-development.md
    membrane-water-potential-transport.md
    hydrophobic-transmembrane-recognition.md
    western-nativepage-blot.md
    antibiotic-drug-mechanism-resistance.md
    molecular-tool-selection.md
    experimental-control-mutant-phenotype.md
    ecology-population-community-model.md
  calibration-sets/
    gold-stratified-sample.md
    recent-modern-style.md
    upper-bound-difficulty.md
```

The structure should remain Markdown-first so local agents and humans can review it easily. Structured data files can be added later if the wiki needs generated tables or validation.

---

## 4. Stage Model

The wiki should preserve stage labels because the same biology appears under different task pressure across time.

| Stage  | Years     | Main calibration use                                                                   |
| ------ | --------- | -------------------------------------------------------------------------------------- |
| Early  | 2003-2008 | baseline recall and one-step application                                               |
| Middle | 2009-2013 | transition into figures, calculations, and statement precision                         |
| Late   | 2014-2018 | long stems, select-all pressure, experiments, high negation rate                       |
| Recent | 2019-2024 | modern single-answer items with figures, Roman statements, and lab/biomedical contexts |

Practice generation should not overfit one stage. Late and Recent should anchor advanced practice, while Early and Middle identify stable core templates.

---

## 5. Subtopic Coverage

The wiki must give every subtopic in the consolidated taxonomy its own page. The full list lives in `raw/markdown/analysis/data/open_exam_subtopic_summary.csv` and is mirrored in [schema.md](../../wiki/usabo-open-exam/schema.md). Pruning by raw frequency is rejected because:

- low-frequency subtopics still appear on the exam and still need calibration anchors when they do;
- modern differentiators (lab methods, immunology, plant transport, development) under-rank by hits but over-index in Recent style;
- a reviewer should be able to look up any subtopic the analysis surfaces and find a page rather than a missing link.

Priority and modern-share remain visible. Build sequence and reviewer attention should walk the subtopic list from highest to lowest hits, but coverage is non-negotiable.

The highest-frequency subtopics from the consolidated analysis, kept here for build-order guidance only:

| Rank | Subtopic                                         | Calibration value                                          |
| ---: | ------------------------------------------------ | ---------------------------------------------------------- |
|    1 | Cardiovascular, respiratory, and renal systems   | pressure-flow, gas exchange, renal transport, homeostasis  |
|    2 | Mendelian genetics and probability               | crosses, carrier risk, conditional probability             |
|    3 | Microbiology, viruses, bacteria, and pathogens   | pathogen scenarios, plasmids, genetic exchange, resistance |
|    4 | Population/community ecology and biodiversity    | population models, community inference, diversity metrics  |
|    5 | Evolution, selection, adaptation, and speciation | selection logic, isolation, adaptation scenarios           |
|    6 | Plant tissues, xylem/phloem, and water transport | source-sink logic, water potential, tissue function        |
|    7 | Plant reproduction, development, and life cycles | ABC flower model, alternation of generations, mutants      |
|    8 | Neurophysiology, muscle, and sensory systems     | action potentials, synapses, muscle mechanism              |
|    9 | Lab methods, biotechnology, and molecular tools  | PCR, gels, blots, sequencing, CRISPR, method choice        |
|   10 | Development, reproduction, and embryology        | fate maps, morphogens, developmental perturbation          |
|   11 | Endocrine feedback and homeostasis               | axis feedback, perturbation prediction                     |
|   12 | Immunology, inflammation, and host defense       | immune cells, antibodies, pathogen response                |

Lab methods, immunology/pathogens, development, and plant transport deserve early reviewer attention even when their raw counts are lower than broad physiology or genetics, because Recent exams use them as differentiators. Lower-frequency subtopics (Hardy-Weinberg, linkage/recombination, polygenic traits, plant hormones, cell signaling, membrane structure) still get pages; they enter mixed review after the higher-frequency core is reviewed.

---

## 6. Reasoning, Format, And Situational Tags

Reasoning, format, and situational tags should be stored separately from topic labels. The 2026-05-08 audit (`docs/audit/wiki-audit-deep-2026-05-08.md`) split the legacy `data_figure_table` tag into two distinct competencies and added integration, distractor, and clinical-skin pages; the current schema reflects that split.

Reasoning tags (one page per tag in `reasoning-patterns/`):

- `negation_trap`
- `quantitative_calculation`
- `quantitative_data_interpretation` (graphs, tables, traces)
- `visual_spatial` (micrographs, cross-sections, gels/blots, pedigree topology, cladogram topology)
- `experimental_control`
- `roman_statements`
- `mechanism_perturbation`
- `cross_topic_integration`
- `pathway_directionality` (forward + inverse cascade reasoning)

A `distractor-taxonomy` reasoning-pattern page captures the ten distractor roles used during practice generation.

Legacy aggregate tag `data_figure_table` is retained on the analysis CSVs and on a hub page until the keyword pipeline is regenerated; new per-question records use the split tags.

Format tags:

- `single_answer`
- `select_all_multi_answer`
- `long_stem`
- `shared_stem`
- `tf_subbubbled`

Situational tags (surface format that does not change reasoning class):

- `clinical_narrative_skin`
- `published_literature_skin`
- `applied_field_scenario`

Important first-round rates:

- Negation traps: 288 questions, about 27%.
- Quantitative/calculation cues: 167 questions, about 15%.
- Data/figure/table reasoning (legacy aggregate): 159 questions, about 15%.
- Experimental/control reasoning: 96 questions, about 9%.
- Roman/multi-statement prompts: 53 questions, about 5%, rising in Recent.
- Select-all/multi-answer format: concentrated in 2010-2017 and absent in parsed 2019-2024 files. Cognitive load migrated into Roman items in 2019-2024.
- Stem length collapses in 2023-2024 to ~66-69 wc, comparable to 2003-2007. Stem-length is itself an era-distinguishing parameter.

Reasoning pages should define what the student must do, how the format raises difficulty, common failure modes, common topic pairings, and generation constraints for original MCQs.

---

## 7. Archetype Library

The first archetype library should include:

- Hardy-Weinberg and carrier-frequency inference.
- Pedigree mode-of-inheritance elimination.
- Mendelian and conditional probability.
- Linkage/recombination map reasoning.
- ABC flower-development mutants.
- Membrane potential, water potential, and transport direction.
- Hydrophobic transmembrane sequence recognition.
- Western/NativePAGE/blot interpretation.
- Antibiotic/drug mechanism plus resistance.
- Modern molecular tool selection.
- Experimental control and mutant-phenotype inference.
- Ecology population/community model interpretation.
- Pathway directionality and inverse problems (added per the 2026-05-08 audit; recurring across signaling, regulation, endocrine, and respiration pillars).

Each archetype page should include:

- abstract mechanism
- required prior knowledge
- typical prompt setup
- correct-answer logic
- distractor families (referencing the `distractor-taxonomy` page)
- difficulty knobs
- safe original variants
- related source anchors (Campbell, Alberts, Vander, Raven, or other), not Campbell alone
- official calibration anchors by `YYYY-QNN`

Archetype pages are the bridge from calibration to future question blueprints.

---

## 8. Per-Year Pages

Each year page should summarize the exam without duplicating full stems. Full official text belongs in private per-question pages under `questions/YYYY/QNN.md`; year pages should link to those records.

- source Markdown path
- answer-key source path
- question count
- known answer-key irregularities
- stage label
- broad topic distribution
- format/reasoning pressure
- notable calibration examples by question ID
- manual-review status

Example page outline:

```markdown
# 2024 USABO Open Exam

## Source

- Exam Markdown: `raw/markdown/2024/2024_OpenExam.md`
- Answer key: `raw/markdown/2024/answer_key.json`
- Stage: Recent
- Question count: 50

## Format Notes

- Single-answer A-E.
- High figure density relative to 2023.
- Roman statements present.

## Calibration Anchors

| Question | Subtopic        | Reasoning tags                          | Archetype               | Status       |
| -------- | --------------- | --------------------------------------- | ----------------------- | ------------ |
| 2024-Q02 | Molecular tools | data_figure_table, experimental_control | western_nativepage_blot | needs review |

## Audit Notes

- Pending manual verification.
```

---

## 9. Per-Question Record

The wiki can use compact records per question, either embedded in year pages or generated from a later structured file.

Recommended schema:

```yaml
question_id: 2024-Q02
year: 2024
number: 2
stage: Recent
source_markdown: raw/markdown/2024/2024_OpenExam.md
answer_key_status: normal
official_answer_ref: answer_key.json
answer_key: C
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars:
  - Molecular/Cell
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - quantitative_data_interpretation
  - experimental_control
format_tags:
  - single_answer
situational_tags:
  - clinical_narrative_skin
distractor_roles:
  - half_mechanism
  - vocab_swap
difficulty_band: modern_medium
difficulty_axes:
  recall: 4
  conceptual: 4
  data: 3
  experimental: 3
  integration: 3
stem_word_count: 95
archetypes:
  - western_nativepage_blot
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
calibration_note: "Tests interpretation of protein assay evidence rather than recall of a named method."
manual_status: needs_review
```

The generated per-question record may include full official text for private local review. Aggregate pages and any public/shareable outputs should use only `YYYY-QNN` references plus paraphrased calibration notes.

Per the 2026-05-08 audit, every record carries:

- a five-axis difficulty vector (R/C/D/E/I, 1-5 each), in addition to the coarse `difficulty_band`. The band is derived from the vector; the vector is the load-bearing field.
- `stem_word_count` so era-faithful practice generation can match observed stem-length signatures (40-69 wc for 2003-2007 / 2023-2024; 80-95 wc for 2014-2018; 110-120 wc for 2020-2021).
- `source_anchors` with one slot per upstream textbook (Campbell, Alberts, Vander, Raven). The earlier `campbell_links` field is retained on legacy records and migrated during review; new records do not collapse all sources into Campbell because the modern Open Exam regularly tests material beyond Campbell's depth.
- Optional `distractor_roles` listing one role per non-key option, drawn from `reasoning-patterns/distractor-taxonomy.md`.
- Optional `situational_tags` for surface format (clinical / pathogen / published-literature / applied-field skins).

Recommended `manual_status` values:

- `needs_review` — not yet manually reviewed.
- `reviewed` — human accepted the metadata for calibration use.
- `needs_topic_check` — biology/key are acceptable, but topic taxonomy is still uncertain.
- `answer_key_missing` — local or official answer key is absent.
- `answer_key_biology_ambiguous` — a key exists, but wording or biology makes the keyed answer unsafe.
- `excluded` — do not use as a clean calibration anchor.

Recommended `answer_key_status` values:

- `normal`
- `missing`
- `disregarded`
- `or_answer`
- `multi_answer`
- `needs_verification`

---

## 10. Subtopic Pages

Each subtopic page should include:

- why this subtopic matters for USABO
- stage trajectory
- common task forms
- recurring mechanism templates
- common traps and distractors (referencing the `reasoning-patterns/distractor-taxonomy.md` taxonomy)
- source anchors (Campbell, Alberts, Vander, Raven) to link later, not Campbell alone
- blueprint ideas for original questions
- reviewed official-question IDs used only as calibration anchors

Example outline:

```markdown
# Mendelian Genetics And Probability

## Why It Matters

High-frequency, cross-era anchor. Appears as direct crosses in earlier years and as conditional probability or embedded genetics in later years.

## Stage Trajectory

| Stage  | Calibration notes                             |
| ------ | --------------------------------------------- |
| Early  | direct crosses and simple probability         |
| Middle | linkage and conditional probability pressure  |
| Late   | multi-step and select-all variants            |
| Recent | Roman statement and applied scenario variants |

## Common Task Forms

- cross setup
- carrier risk
- pedigree inference
- Roman statement evaluation
- quantitative calculation

## Distractor Families

- unconditional vs conditional probability
- genotype/phenotype ratio swap
- autosomal vs X-linked scope error
- independent assortment assumed when linkage is present

## Calibration Anchors

Use `YYYY-QNN` references only; avoid copying full official stems.
```

---

## 11. Calibration Sets

Calibration sets should provide curated slices of the corpus for downstream work.

Initial sets:

- `gold-stratified-sample.md`: manually reviewed questions spanning stages, subtopics, reasoning tags, and irregular answer-key statuses.
- `recent-modern-style.md`: reviewed Recent items that represent current single-answer, figure/Roman/lab style.
- `upper-bound-difficulty.md`: anchors from 2016, 2017, 2020, and 2021.

Start with a stratified set rather than all 1082 questions:

- all 98 unclassified questions
- at least one calibration anchor from every subtopic in the consolidated taxonomy, sampling weighted by hits so high-frequency subtopics carry more anchors but rare ones still appear
- representative Early, Middle, Late, and Recent items
- upper-bound difficulty anchors from 2016, 2017, 2020, and 2021
- recent-style anchors from 2023 and 2024
- answer-key irregularity examples

---

## 12. Audit Queue

`audit-queue.md` should track known data-quality issues:

- Verify whether 2019 truly has 47 questions in the source Markdown.
- Resolve the 2013 answer-key gap.
- Normalize answer-key statuses for disregarded, `OR`, and multi-answer cases.
- Classify the 98 unclassified questions in `raw/markdown/analysis/data/open_exam_unclassified_questions.csv`.
- Patch `raw/markdown/analysis/code/generate_consolidated_subtopic_analysis.py` to recognize `Recent 2019-2024` (currently hardcoded to 3 stages and crashes on years ≥ 2019).
- Migrate per-question records from legacy `data_figure_table` reasoning tag to `quantitative_data_interpretation` plus `visual_spatial`.
- Migrate per-question records from legacy `campbell_links` field to structured `source_anchors` (Campbell, Alberts, Vander, Raven).
- Extend the keyword set so Recent counts capture lipid nanoparticles, NativePAGE, Cre-Lox, hyperactive transposon screens, and modern sequencing workflows.
- Decide whether per-question records should live directly in Markdown, JSON/YAML files, or generated Markdown from structured data.
- Decide how much official-question paraphrase is acceptable in private docs while avoiding public redistribution risk.

---

## 13. Build Sequence

1. Create `wiki/usabo-open-exam/index.md`, `methodology.md`, `schema.md`, and `audit-queue.md`.
2. Create stage pages for Early, Middle, Late, and Recent. The Recent page must capture the stem-length collapse (2023-2024) and the select-all → Roman cognitive-load transfer.
3. Create one first-pass page for every subtopic in the consolidated taxonomy. Walk the analysis from highest to lowest hits, but stop at coverage of every subtopic, not at the top 12.
4. Create first-pass pages for every reasoning, format, and situational tag in §6. The legacy `data-figure-table.md` is split into `quantitative-data-interpretation.md` and `visual-spatial-reasoning.md`. Add `cross-domain-integration.md`, `clinical-pathogen-narrative.md`, and `distractor-taxonomy.md`.
5. Create one first-pass page for every archetype listed in §7 (twelve archetypes). Coverage of all archetypes is required at this milestone, not deferred until reviewed anchors land.
6. Create `strategies/solving-protocols.md` capturing time triage, item-type tactics, and per-domain solving algorithms (genetics, evolution, ecology, behavior). Source: `raw/markdown/analysis/open_exam_analysis_claude.md` §6 and `open_exam_analysis_gemini.md` §5.
7. Build `gold-stratified-sample.md` with a small reviewed set spanning every subtopic. Each record carries the five-axis difficulty vector and `source_anchors`, not a single Campbell pointer.
8. Use the reviewed sample to validate schema fields before scaling.

Do not attempt full per-question curation in one pass. The useful first milestone is a small, accurate calibration set that proves the wiki structure works while still touching every subtopic. Crucially, "first-pass page exists" is not the same as "calibration anchored." Promotion from scaffold to anchored content is a separate milestone (`gold-stratified-sample` populated).

---

## 14. Success Criteria

The calibration wiki is useful when it can answer these questions without rereading every raw exam:

- What knowledge target is being tested?
- What task form makes the question USABO-like?
- What stage or year cluster is the best calibration reference?
- What recurring archetype does the question instantiate?
- What distractor family is most relevant?
- What Campbell concept page should eventually ground this pattern?
- What would be a safe original variant?

The wiki is ready to feed question blueprints when its reviewed calibration entries are consistent enough that two reviewers would assign the same subtopic, reasoning tags, difficulty band, and archetype for most sampled questions.
