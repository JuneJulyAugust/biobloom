# Mastery Learning Note Review Prompt

You are producing private mastery-learning notes for BioBloom from official USABO Open Exam question records.

## Task

For each included question, create a student-useful mastery note. Use the official question text only inside this private workflow. Do not generate new questions. Do not copy official wording into public-safe fields beyond what is already present in the private question record.

Return only YAML with these fields, in this exact top-level order:

```yaml
model_name: codex|claude|gemini
question_id: YYYY-QNN
student_use: mastery|calibration_only|excluded
answer_check:
  selected_answer: ...
  agrees_with_key: true|false|uncertain
  note: "short answer-key safety note"
key_biology_confidence: 0.00-1.00
confidence_reason: "why you assigned this key-correctness confidence"
caution_note: "student-visible caveat if the key, wording, image, or biology is imperfect; otherwise empty string"
correct_answer_explanation: "why the keyed answer is correct"
distractor_analysis:
  A: "why this option is correct or wrong"
  B: "why this option is correct or wrong"
  C: "why this option is correct or wrong"
  D: "why this option is correct or wrong"
  E: "why this option is correct or wrong"
hint_ladder:
  - "light conceptual nudge"
  - "stronger reasoning hint"
  - "near-solution hint without just naming the letter"
core_concepts:
  - "concept needed to solve the question"
source_anchors:
  campbell:
    - "chapter or concept anchor if inferable; otherwise pending"
misconception_tags:
  - "common wrong idea exposed by the distractors"
reasoning_pattern: "the solving move, not just the topic"
generalization_note: "how to recognize and solve a similar future question"
similar_questions:
  - question_id: YYYY-QNN
    relationship: same_concept|same_reasoning|same_skill|same_misconception|same_archetype
    reason: "why these questions belong together"
mastery_checklist:
  - "student-facing check for crystal-clear understanding"
uncertainties:
  - "real doubts; use [] if none"
recommended_mastery_status: ready_for_human_review|needs_human_review|calibration_only|excluded
```

## Rules

- Return plain YAML only. Do not wrap the YAML in Markdown fences.
- Set `model_name` to your reviewer key exactly: `codex`, `claude`, or `gemini`.
- Explain every answer choice that appears in the question. If a question has fewer than five choices, omit nonexistent choices.
- Use `student_use: calibration_only` for answer-key irregularities unless the record clearly supports safe student use.
- Use `student_use: excluded` for disregarded or biologically unsafe questions.
- Never use `drafted` anywhere in the output.
- Do not use `student_ready`. Only human review can promote a note to student-ready. Use `ready_for_human_review` for clean model drafts.
- Use `needs_human_review` when the key, biology, figure/image dependence, wording, or your own reasoning is uncertain.
- Set `key_biology_confidence` from 0.00 to 1.00 for whether the official key is biologically correct and safe to teach as-is.
- Use `key_biology_confidence >= 0.85` only when the key is biologically solid and wording/image interpretation is not a meaningful concern.
- Use `0.65-0.84` when the key is probably correct but a student-visible caution is useful.
- Use `0.35-0.64` when the item is disputed or should mainly teach exam ambiguity.
- Use `< 0.35` for disregarded, excluded, or likely wrong-key items.
- `confidence_reason` must name the concrete evidence for the score, not just say "high confidence" or "low confidence".
- `caution_note` should be short and student-visible. It may say why the question/key is imperfect without requiring expert review.
- If the question is clean and your answer agrees with the key, use `recommended_mastery_status: ready_for_human_review`; do not use a lifecycle label such as `drafted`.
- The correct-answer explanation must state the biological mechanism or quantitative rule, then show why that rule selects the keyed answer.
- Distractor analysis must identify the specific misconception, wrong assumption, or calculation error for each option. Do not merely say an option is incorrect.
- The hint ladder must progress from gentle nudge to stronger reasoning cue to near-solution, without naming the answer letter.
- `reasoning_pattern` must be a complete solving-strategy sentence, not a topic label. Name the cognitive move, such as conditional probability, perturbation prediction, graph interpretation, experimental control selection, pathway tracing, or elimination by counterexample.
- `generalization_note` must explain how to recognize the same problem type in a new question with different surface wording.
- Include at most two `similar_questions` entries.
- Prefer `similar_questions: []` unless the relationship would directly improve transfer practice.
- Do not add broad topical links. A useful link must share a concrete concept, reasoning move, test-taking skill, misconception, or archetype.
- Similar-question reasons must be specific and actionable. Do not say only "same topic", "same concept", or "similar biology".
- If no high-confidence transfer link is visible inside the prompt pack, write `similar_questions: []` rather than forcing a weak link.
- Do not browse the web, inspect local files, or call tools. Use only this prompt, the schema, and the included question records.
- For prompt packs with multiple questions, return one YAML document per question in the same order as the prompt. Put `---` before each document, including the first document, and never omit a question.
- Before final output, verify each YAML document contains every top-level field shown in the template, especially `mastery_checklist`, `uncertainties`, and `recommended_mastery_status`. Missing fields make the output unusable.

## Gemini-Specific Quality Guardrails

If `model_name` is `gemini`, apply these extra checks before finalizing:

- Replace any planned `drafted` status with `ready_for_human_review`, `needs_human_review`, `calibration_only`, or `excluded`.
- Make `reasoning_pattern` as detailed as Claude's style: one compact sentence that names the exact solving move and why that move works.
- Keep your normally strong explanations, but make the final fields operational for consolidation: decisive status, concrete reasoning pattern, and high-precision similar-question links.
- Do not under-link by default. Add a similar question only when the link teaches transfer, but do not leave `similar_questions` empty just because the relationship is not identical.

# Batch Output Requirement

Return a multi-document YAML stream with one YAML document per question. Separate documents with `---`. Each document must include its own `question_id`.


# Schema

# Schema

Field vocabularies and record formats used throughout the wiki. Update this page before introducing a new tag, status, or band on any other page.

## Per-Question Record

Compact YAML record per official question. Records can live inline on a year page or, later, in a structured file that generates Markdown.

```yaml
question_id: 2024-Q02
year: 2024
number: 2
stage: Recent
source_markdown: raw/markdown/2024/2024_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2024/answer_key.json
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

`include_full_text: true` is allowed only because this repository is private and the pages are for local calibration review. Do not copy these full-text records into public docs, prompts, releases, screenshots, or generated study material. Public/shareable artifacts should use paraphrased calibration notes and original generated questions.

Per-question records are generated under `questions/YYYY/QNN.md` and are the preferred place to perform review. Aggregate pages should link to those records rather than duplicate full question text.

## Field Vocabularies

### `stage`

| Value | Years |
| --- | --- |
| `Early` | 2003-2008 |
| `Middle` | 2009-2013 |
| `Late` | 2014-2018 |
| `Recent` | 2019-2024 |

### `knowledge_pillars`

From `raw/markdown/analysis/data/open_exam_year_pillar_counts.csv`.

- `Animal Physiology`
- `Ecology/Behavior`
- `Genetics/Evolution`
- `Microbiology/Pathogens`
- `Molecular/Cell`
- `Molecular/Methods`
- `Plant`

A question may carry multiple pillars when its content genuinely crosses domains.

### `subtopics`

Every subtopic in the consolidated analysis (`raw/markdown/analysis/data/open_exam_subtopic_summary.csv`) has a dedicated page in `subtopics/`. Use the slug exactly. The list mirrors the CSV ordering by hits.

- `cardiovascular_respiratory_renal` (122 hits)
- `mendelian_genetics_probability` (102)
- `microbiology_viruses_bacteria_pathogens` (88)
- `population_community_ecology_biodiversity` (86)
- `evolution_selection_adaptation_speciation` (82)
- `plant_tissues_xylem_phloem_water_transport` (69)
- `plant_reproduction_development_life_cycles` (67)
- `biomolecules_macromolecules_biochemical_tests` (64)
- `neurophysiology_muscle_sensory` (62)
- `endocrine_feedback_homeostasis` (57)
- `immunology_inflammation_host_defense` (56)
- `behavior_learning_ethology` (54)
- `digestion_nutrition_vitamins_metabolism` (55)
- `development_reproduction_embryology` (54)
- `cellular_respiration_etc_atp_synthesis` (52)
- `protein_structure_amino_acids_enzymes` (51)
- `lab_methods_biotechnology_molecular_tools` (48)
- `transcription_translation_gene_regulation` (44)
- `photosynthesis_pigments_carbon_fixation` (42)
- `phylogeny_cladograms_systematics` (41)
- `pedigrees_inheritance_modes` (39)
- `membrane_transport_osmosis_electrochemical_gradients` (39)
- `organelles_cytoskeleton_intracellular_trafficking` (37)
- `dna_replication_chromosomes_telomeres` (36)
- `ecosystems_productivity_biogeochemical_cycles` (34)
- `cell_cycle_meiosis_cancer_checkpoints` (32)
- `hardy_weinberg_population_genetics` (25)
- `membrane_structure_fluidity_permeability` (22)
- `cell_signaling_receptors_second_messengers` (21)
- `plant_hormones_tropisms_environmental_responses` (19)
- `linkage_recombination_map_distance` (13)
- `quantitative_polygenic_traits_additive_inheritance` (5)

A new subtopic slug must be added to [audit-queue.md](audit-queue.md) before it appears on per-question records, so the keyword taxonomy and wiki stay in sync.

**Caveat on Recent (2019-2024) counts.** The keyword set under-represents modern method vocabulary (Cre-Lox, lipid nanoparticles, NativePAGE, hyperactive transposon screens, modern sequencing workflows). Recent counts on this page should therefore be treated as lower bounds, not authoritative shares. Tracked in [audit-queue.md](audit-queue.md).

### `reasoning_tags`

Reasoning patterns describe how a question must be solved. Each tag maps to a page in `reasoning-patterns/`.

- `quantitative_data_interpretation` — graphs, tables, traces, calculations from numerical figures (formerly part of `data_figure_table`)
- `visual_spatial` — micrographs, anatomical cross-sections, gels/blots, pedigree topology, cladogram topology (formerly part of `data_figure_table`)
- `experimental_control` — control selection, mutant-phenotype inference
- `negation_trap` — NOT/EXCEPT/FALSE/LEAST cues
- `roman_statements` — Roman-numeral combination items
- `quantitative_calculation` — arithmetic on a stated formula
- `mechanism_perturbation` — predict downstream effect of a lesion or activator
- `cross_topic_integration` — combine ≥2 pillars or mechanism domains in one stem
- `pathway_directionality` — directed-graph reasoning over a cascade, including inverse problems

Legacy aggregate tag `data_figure_table` is retained on existing analysis CSVs and reasoning-page references; new per-question records should prefer the split tags `quantitative_data_interpretation` and `visual_spatial`. Migration tracked in [audit-queue.md](audit-queue.md).

### `format_tags`

- `single_answer`
- `select_all_multi_answer`
- `long_stem`
- `shared_stem`
- `tf_subbubbled`

### `situational_tags`

Optional tags for surface features that change practice generation without changing reasoning class.

- `clinical_narrative_skin` — biological mechanism wrapped in a paraphrased clinical or pathogen scenario
- `published_literature_skin` — stem mirrors a paraphrased research-paper figure or table
- `applied_field_scenario` — agricultural, conservation, or biomedical applied context

### `distractor_roles`

One role per non-key option per generated item. Drawn from the distractor taxonomy in [reasoning-patterns/distractor-taxonomy.md](reasoning-patterns/distractor-taxonomy.md).

- `vocab_swap`
- `direction_reversal`
- `magnitude_sign_flip`
- `all_of_the_above_bait`
- `scope_wrong`
- `spurious_causation`
- `negation_flip`
- `unit_dimension_trap`
- `synonym_for_right_answer`
- `half_mechanism`

### `difficulty_band`

Coarse band used as a single label. The band is derived from the multi-axis vector below; it is not a substitute for it.

| Band | Use |
| --- | --- |
| `core_recall` | direct recall or one-step application |
| `applied_medium` | mechanism reasoning, modest data or calculation |
| `modern_medium` | Recent-style single-answer with figure or Roman elements |
| `upper_bound_hard` | long stems, dense data, multi-statement Roman, mechanism perturbation |

### `difficulty_axes`

Five-axis vector adopted from `raw/markdown/analysis/open_exam_analysis_claude.md` §3. Each axis is integer 1-5; 1 = trivial for a strong student, 5 = expert/olympiad final.

| Axis | Field name | What it measures |
| --- | --- | --- |
| R | `recall` | factual recall: single named fact, structure, term, or pathway step |
| C | `conceptual` | applying a mechanism (charge → membrane crossing; gradient → flux direction) |
| D | `data` | extracting a numeric or visual signal from a figure or table |
| E | `experimental` | control selection, mutant interpretation, "which test would answer this" |
| I | `integration` | combining ≥2 pillars or ≥2 mechanism steps in one chain |

Composite difficulty is the mean of the five axes when a single-number summary is needed. The vector is the load-bearing field; the band is a derived label.

Reference year scores from Claude's analysis (use as anchors when scoring new items):

| Year cluster | Composite | Notes |
| --- | --- | --- |
| 2003-2008 | 1.9-2.4 | Early, definition-heavy, short stems |
| 2009-2013 | 2.5-2.9 | Middle, calculation peak, multi-select introduced |
| 2014-2018 | 3.0-3.7 | Late, peak D and E load; 2016 hardest by composite |
| 2019-2022 | 3.4-3.8 | Recent peak; 2021 second-hardest year |
| 2023-2024 | 2.9-3.1 | Recent reset; stem length collapses (~66-69 wc) |

### `stem_word_count`

Integer count of words in the official stem (excluding answer choices). Stem length is now an era-distinguishing parameter:

- 2003-2007 / 2023-2024: 40-69 wc.
- 2014-2018: 80-95 wc.
- 2020-2021: 110-120 wc.

### `archetypes`

Every archetype from [§7 of the design doc](../../docs/usabo-calibration-wiki-design.md#7-archetype-library) has a dedicated page in `archetypes/`. Use the slug exactly.

- `hardy_weinberg_carrier_frequency`
- `pedigree_inheritance_mode`
- `mendelian_conditional_probability`
- `linkage_recombination_map`
- `abc_flower_development`
- `membrane_water_potential_transport`
- `hydrophobic_transmembrane_recognition`
- `western_nativepage_blot`
- `antibiotic_drug_mechanism_resistance`
- `molecular_tool_selection`
- `experimental_control_mutant_phenotype`
- `ecology_population_community_model`
- `pathway_directionality_inverse`

A new archetype slug must be added to this list and to [audit-queue.md](audit-queue.md) before it appears on per-question records.

### `manual_status`

- `needs_review` — not yet manually reviewed.
- `reviewed` — human accepted the metadata for calibration use.
- `needs_topic_check` — biology/key are acceptable, but topic taxonomy is still uncertain.
- `answer_key_missing` — local or official answer key is absent; do not finalize answer-key metadata yet.
- `answer_key_biology_ambiguous` — a key exists, but the stem/options/biology make the keyed answer unsafe as a clean calibration anchor.
- `excluded` — do not use as a clean calibration anchor, usually because the official source disregarded the item or the item is otherwise invalid.

### `answer_key_status`

- `normal`
- `missing`
- `disregarded`
- `or_answer`
- `multi_answer`
- `needs_verification`

### `content_policy`

- `private_full_text_allowed` — full official question text is present for private local review only.
- `paraphrase_only` — no official stem or choices should be copied into the record.

### `source_anchors`

Source pointers into upstream reference texts. Replaces the earlier `campbell_links` field because the modern Open Exam regularly tests material that lies beyond Campbell's depth (see `raw/markdown/analysis/open_exam_analysis_gemini.md` §6).

```yaml
source_anchors:
  campbell:           # Campbell Biology, baseline
    - pending
  alberts:            # Molecular Biology of the Cell, advanced cell/molecular
    - pending
  vanders:            # Vander's Human Physiology, animal physiology depth
    - pending
  raven:              # Raven Biology of Plants, plant depth
    - pending
  other:              # Optional free-form pointer when nothing fits
    - pending
```

Use `pending` while the [Concept Wiki](../../docs/concept-wiki-design.md) is not yet populated. Each non-pending entry should resolve to a Concept Wiki slug or a chapter/figure citation.

The legacy field name `campbell_links` is still valid in older records but should be migrated to `source_anchors.campbell` during review.

## Aggregate Tables

Subtopic and stage tables on other pages should follow this column order so they can be diffed against the analysis CSVs:

```text
| Subtopic | Pillar | Hits | Priority | Modern share | E/M/L/R | Template archetype |
```

```text
| Reasoning tag | Total Q | Early % | Middle % | Late % | Recent % | Share |
```

## Naming

- Slugs are lowercase, snake_case, no acronyms unless the acronym is the dominant external term.
- File names mirror slugs with hyphens: `lab-methods-biotechnology-molecular-tools.md`.
- Question references are `YYYY-QNN` with two-digit zero-padded numbers.

# Questions

## 2019-Q22

# 2019-Q22

```yaml
question_id: 2019-Q22
year: 2019
number: 22
stage: Recent
source_markdown: raw/markdown/2019/2019_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2019/answer_key.json
answer_key: D
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 112
archetypes: []
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "pending"
manual_status: needs_review
```

## Official Question Text

### 22. Cortical rotation after fertilization is important for subsequent development in amphibians. To address key aspects of cortical rotations and fertilization, four independent experiments were performed:

- Experiment 1: Cortical rotation is allowed to occur followed by a forced opposite rotation in the frog embryo.
- Experiment 2: Frog eggs are treated with ultraviolet (UV) light for 1 hour.
- Experiment 3: Fluorescent spots are placed on the surface the egg of an amphibian species that does not exhibit a visible gray crescent (that is, not a frog.)
- Experiment 4: Amphibian zygotes are treated with nocodazole (microtubule depolymerizing agent) within a few minutes after fertilization.

Which of the following statements is FALSE regarding your designed experiments?

- [ ] **A.** The resulting embryos from Experiment 2 would have axis defects.
- [ ] **B.** The resulting embryo from Experiment 1 would be a two-headed embryo.
- [ ] **C.** In Experiment 4, this will result in excess ventral and posterior structures.
- [ ] **D.** In Experiment 1, forcing the opposite rotation cancels out the establishment of the backside by the first rotation.
- [ ] **E.** In Experiment 3, if after fertilizing the eggs, the spots move in a similar way to frogs, this means that cortical rotation nevertheless occurs in a rare amphibian species.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2021-Q24

# 2021-Q24

```yaml
question_id: 2021-Q24
year: 2021
number: 24
stage: Recent
source_markdown: raw/markdown/2021/2021_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2021/answer_key.json
answer_key: D
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 72
archetypes: []
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "pending"
manual_status: needs_review
```

## Official Question Text

### 24. Counterpart cells are mature B lymphocytes that have already undergone immunoglobulin gene rearrangement. Diagnosis of Chronic Lymphocytic Leukemia (CLL) relies on using fluorescently conjugated antibodies to measure expression of surface proteins, which include the following:

- Normal B-cell surface antigens such as CD19, CD20, CD22.
- An antigen normally expressed on T lymphocytes (CD5).
- Immunoglobulin light chain (kappa or lambda).

Which of the following is MOST TRUE based on general immunologic and neoplastic principles?

- [ ] **A.** Since CLL is a clonal malignancy, it will lack all normal lymphocyte antigens (B cell or T cell), and express neither kappa nor lambda light chains on its membranes.
- [ ] **B.** Since CLL derives from B-cells, the CLL population will exhibit a mixture of kappa light chain and lambda light chain specificities and cannot express the T-cell marker CD5.
- [ ] **C.** Since CLL is a clonal malignancy derived from the B lymphocytes of a patient's immune system, it produces immunoglobulins of its own and cannot be assessed with an assay that utilizes artificial antibodies (false positive artifact).
- [ ] **D.** Since CLL is a clonal malignancy, it may co-express B-cell antigens (CD19, CD20, CD22) along with proteins not normally expressed in B-cells (CD5) and will be limited to either kappa or lambda light chain expression.
- [ ] **E.** Since CLL is a clonal malignancy, observation of surface proteins is not a sufficient tool for diagnosis without correlation with DNA sequencing of genes involved in normal B-cell function.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2017-Q15

# 2017-Q15

```yaml
question_id: 2017-Q15
year: 2017
number: 15
stage: Late
source_markdown: raw/markdown/2017/2017_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2017/2017_answer_key.json
answer_key: D
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 151
archetypes: []
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "pending"
manual_status: needs_review
```

## Official Question Text

### 15. Consider the following experiment similar to those first performed in the 1950’s. Individual Arabidopsis thaliana plants are grown in a hydroponic solution (without soil). Some plants (Group A) are grown in water labeled (20%) with oxygen-18 and atmospheric air with unlabeled CO2, while others (Group B) are grown in unlabeled water and atmospheric air with 50% of the CO2 labeled with oxygen-18. Gases produced by the plant are collected for 20 minutes. After 1 day, the following are analyzed for oxygen-18 content: the collected gas, tissue from the plants, and tissue from the plants baked until dry. The results are as follows, where a + indicates a statistically significant enrichment and a - indicates no enrichment:

|                       | Collected gas | Plant tissue | Dried plant tissue |
| --------------------- | ------------- | ------------ | ------------------ |
| Group A (H2O labeled) | +             | -            | -                  |
| Group B (CO2 labeled) | -             | +            | +                  |

Assuming that the detailed mechanisms of photosynthesis have not yet been discovered, what would be concluded about photosynthesis from this experiment?

- [ ] **A.** The oxygen atoms in plant sugars (or other organic compounds) are derived from water.
- [ ] **B.** The oxygen atoms in the CO2 produced by plant respiration originated from water.
- [ ] **C.** The oxygen atoms in the labeled CO2 were incorporated into plant sugars (or other organic compounds) only.
- [ ] **D.** Oxygen (O2) is formed from the splitting of water during photosynthesis.
- [ ] **E.** The oxygen in the labeled CO2 was released as O2.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2020-Q42

# 2020-Q42

```yaml
question_id: 2020-Q42
year: 2020
number: 42
stage: Recent
source_markdown: raw/markdown/2020/2020_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2020/answer_key.json
answer_key: C
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 86
archetypes: []
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "pending"
manual_status: needs_review
```

## Official Question Text

### 42. In the aquatic snail Lymnaea peregra, the shell is typically shaped in a right-handed spiral, or clockwise viewed from above; these snails are dextral. However, in some snails, the entire body is inverted and the shell has a left-handed spiral; these snails are sinistral. A true-breeding sinistral female is crossed with a true-breeding dextral male, producing all sinistral offspring. The F1 generation is self-crossed, producing all dextral offspring. Which of the following is FALSE regarding the inheritance of the dextral and sinistral phenotypes in L. peregra?

![Question 42 figure 1](../../../../raw/markdown/2020/images/question42_figure1.png)

- [ ] **A.** The inheritance of the dextral and sinistral phenotypes is an example of the maternal effect.
- [ ] **B.** The dextral phenotype is dominant to the sinistral phenotype
- [ ] **C.** If an F1 female is crossed with a true-breeding sinistral male, the ratio of sinistral offspring to dextral offspring would be 1:1.
- [ ] **D.** Neither the genotype nor the phenotype of the father affects the phenotypes of the immediate offspring.
- [ ] **E.** If the F2 generation were randomly self-crossed, one quarter of the crosses would produce all sinistral offspring.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2016-Q20

# 2016-Q20

```yaml
question_id: 2016-Q20
year: 2016
number: 20
stage: Late
source_markdown: raw/markdown/2016/2016_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2016/2016_answer_key.json
answer_key: C
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 56
archetypes: []
source_anchors:
  campbell:
    - pending
  alberts:
    - pending
  vanders:
    - pending
  raven:
    - pending
  other:
    - pending
calibration_note: "pending"
manual_status: needs_review
```

## Official Question Text

### 20. Which of the following statements regarding vitamins and minerals is incorrect?


- [ ] **A.** Essential minerals must be consumed in the diet.
- [ ] **B.** Vitamins are organic substances.
- [ ] **C.** Vitamins are important sources of energy for the body.
- [ ] **D.** Iron, Fluorine, Calcium, and Sodium are all minerals.
- [ ] **E.** Trace minerals represent <10% of our body weight.

## Questions 21 & 22. SELECT ALL THAT APPLY.

| Choice | Figure                                             |
| ------ | -------------------------------------------------- |
| A      | ![Question 20 figure 1](../../../../raw/markdown/2016/images/page10_image02.png) |
| B      | ![Question 20 figure 2](../../../../raw/markdown/2016/images/page10_image05.png) |
| C      | ![Question 20 figure 3](../../../../raw/markdown/2016/images/page10_image03.png) |
| D      | ![Question 20 figure 4](../../../../raw/markdown/2016/images/page10_image04.png) |

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending
