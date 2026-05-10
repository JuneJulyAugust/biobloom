# Calibration Anchor Review Prompt

You are reviewing one or more private USABO Open Exam calibration records for BioBloom.

## Task

Assign calibration metadata according to the provided schema. Use the official question text only to classify each item. Do not rewrite the questions. Do not generate new questions.

Return only YAML with these fields, in this exact top-level order:

```yaml
model_name: codex|claude|gemini
question_id: YYYY-QNN
answer_check:
  selected_answer: ...
  agrees_with_key: true|false|uncertain
  note: "short note"
knowledge_pillars:
  - ...
subtopics:
  - ...
reasoning_tags:
  - ...
format_tags:
  - ...
situational_tags:
  - ...
difficulty_band: core_recall|applied_medium|modern_medium|upper_bound_hard
difficulty_axes:
  recall: 1-5
  conceptual: 1-5
  data: 1-5
  experimental: 1-5
  integration: 1-5
archetypes:
  - ...
distractor_roles:
  A: ...
  B: ...
  C: ...
  D: ...
  E: ...
calibration_note: "one sentence: what this official item calibrates"
uncertainties:
  - "list real doubts; leave empty if none"
recommended_manual_status: reviewed|needs_topic_check|answer_key_missing|answer_key_biology_ambiguous|needs_review|excluded
```

## Rules

- Use only schema-approved tags unless you explicitly add an uncertainty.
- Use only the schema and question content included in this prompt. Do not inspect local files, search the repository, browse the web, or call tools.
- If no archetype fits, use an empty list and explain why under uncertainties.
- Use `answer_key_missing` only when the source record has no usable answer key.
- Use `answer_key_biology_ambiguous` only when a key exists but the biology, wording, or answer choices make the keyed answer unsafe.
- Use `excluded` only when the source record says the official item is disregarded or excluded.
- Prefer one or two subtopics. Add more only when the question genuinely crosses domains.
- The `calibration_note` must be paraphrased and should not copy the official wording.
- Return plain YAML only. Do not wrap the YAML in Markdown fences.
- Do not include greetings, explanations, headings, file names, Markdown, or any prose outside YAML.
- Every YAML document must be a mapping and must include every field shown above. Use `[]` for empty lists and quote uncertain scalar values.
- Set `model_name` to your reviewer key exactly: `codex`, `claude`, or `gemini`.
- For prompt packs with multiple questions, return one YAML document per question in the same order as the prompt. Put `---` before each document, including the first document, and never omit a question.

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

- `needs_review`
- `reviewed`
- `answer_key_missing` — source answer key is absent.
- `answer_key_biology_ambiguous` — key exists, but wording or biology makes the keyed answer unsafe.
- `needs_topic_check`
- `excluded`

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

## 2016-Q36

# 2016-Q36

```yaml
question_id: 2016-Q36
year: 2016
number: 36
stage: Late
source_markdown: raw/markdown/2016/2016_OpenExam.md
answer_key_status: multi_answer
official_answer_ref: raw/markdown/2016/2016_answer_key.json
answer_key: A+C+D
content_policy: private_full_text_allowed
include_full_text: true
knowledge_pillars: []
subtopics: []
reasoning_tags: []
format_tags:
  - select_all_multi_answer
situational_tags: []
distractor_roles: []
difficulty_band: pending
difficulty_axes:
  recall: pending
  conceptual: pending
  data: pending
  experimental: pending
  integration: pending
stem_word_count: 162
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

### 36. Consider the existence of a hypothetical operon, pac, which controls the expression of several enzymes involved in the metabolism of alcohol. The structure of the operon is as shown below:

The gene for the operon regulatory protein is represented as pacR, which is normally made in inactive form. The pac operon includes a promoter P and an operator sequence O, as well as genes coding the metabolic proteins. Binding of alcohol to pacR activates pacR, allowing it to bind to the O sequence, where it acts as a crucial transcription factor.

To study the pac operon, you generate diploids with various mutations in the pac operon and plate them on medium containing alcohol as the only carbon source. (A plus sign denotes the wild-type form of the component while a minus sign denotes mutation in that component.) Of the following mutants listed, select the choice that best corresponds to those mutants that will successfully survive in your experiment. SELECT ALL THAT APPLY.

![Question 36 figure 1](../../../../raw/markdown/2016/images/page15_image01.png)

- [ ] **A.** pacR-P+O+/pacR+P-O-.
- [ ] **B.** pacR-P+O-/pacR+P-O+.
- [ ] **C.** pacR+P-O+/pacR-P+O+.
- [ ] **D.** pacR+P+O+/pacR-P-O+
- [ ] **E.** pacR+P+O-/pacR+P-O+

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2017-Q37

# 2017-Q37

```yaml
question_id: 2017-Q37
year: 2017
number: 37
stage: Late
source_markdown: raw/markdown/2017/2017_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2017/2017_answer_key.json
answer_key: A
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
stem_word_count: 233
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

### 37. Unlike the eukaryotes, there is only one origin of replication (ori site) in the bacterial genome. If DNA polymerase enzyme adds nucleotides at the rate of 10,000 base pairs/minute in one direction and the bacterial cells replicate their entire genome every 20 minutes, what is the size of the bacterial genome?

- [ ] **A.** $4 \times 10^5$ base pairs.
- [ ] **B.** $2 \times 10^5$ base pairs.
- [ ] **C.** $4 \times 10^5$ base.
- [ ] **D.** $2 \times 10^5$ base.

## Questions 38 to 41. Next Generation Sequencing (NGS) technologies automate sequencing of billions of base pairs (bp) across many pooled samples, each sample previously labeled with a unique oligonucleotide “barcode” allowing for subsequent identification of sequences with the samples they came from. Suppose you wanted to study the composition of oral bacteria from 100 patients by using NGS to sequence the DNA isolated from saliva and then aligning the resulting sequences to a database in order to compare the compositions of bacteria identified from each patient. You were able to sequence 9 x 109 bp of total bacterial sequence among all your samples. Below is a table of sequencing data for some of the samples.

Table of read depths and compositions

| Sample # | Barcode  | Number of Sequencing Reads |
| :------: | :------: | :------------------------: |
|          | ATGCGCAT |           121854           |
|    4     | ATATCTGC |           394553           |
|    26    | ATGTCCGC |           67502            |

Assuming that each sequence consists of 300bp, could be sequenced from either the forward or reverse strand of the DNA, and for simplicity, that all sequences were of good quality, indicate if each of the following statements is TRUE (Use A) or FALSE (Use B):

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2018-Q11

# 2018-Q11

```yaml
question_id: 2018-Q11
year: 2018
number: 11
stage: Late
source_markdown: raw/markdown/2018/2018_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2018/2018_answer_key.json
answer_key: E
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
stem_word_count: 149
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

### 11. Observe the seedlings growing below which have a loss of function mutation in the ethylene receptor.

![Question 11 figure 1](../../../../raw/markdown/2018/images/page04_image01.png)

Which of the following statement(s) is (are) TRUE regarding this mutant’s growth response NOT being related to a triple response? Select one response A, B, C, D, or E.

I. This mutant will not respond to the exposure of ethylene under any circumstances.
II. This mutant has a constitutive activity where it leads to the activation of kinase, which is important for the triple response.
III. This mutant has a constitutive activity where it leads to the inactivation of kinase, which is important for the triple response.
IV. If this mutant is treated with aminoethoxyvinylglycine (ethylene synthesis inhibitor), this mutant will be able to undergo triple response.
V. If this mutant is treated with aminoethoxyvinylglycine (ethylene synthesis inhibitor), this mutant will not respond to the treatment and not undergo triple response.

- [ ] **A.** I.
- [ ] **B.** II, IV.
- [ ] **C.** III, V.
- [ ] **D.** I, II, IV.
- [ ] **E.** I, III, V. .

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2019-Q06

# 2019-Q06

```yaml
question_id: 2019-Q06
year: 2019
number: 6
stage: Recent
source_markdown: raw/markdown/2019/2019_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2019/answer_key.json
answer_key: E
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
stem_word_count: 188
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

### 6. A literature search reveals that NOX2 is an important protein complex responsible for generating the reactive oxygen species (ROS) in natural killer (NK) cells. RNA interference (RNAi) was used against NOX2 in NK cells. ROS production was measured with a general fluorescent ROS probe and compared to the control NK cells. The general ROS probe fluorescence intensity was significantly lower in the experimental group when compared to the control NK cells. Your lab is attempting to uncover the intracellular mechanism of ROS production in NK cells. The graduate student conducting the experiment insists that NOX2 was functionally knocked out in the cell line using synthetic single-stranded RNA for RNAi and concludes that the functional removal of NOX2 by RNAi results in no ROS production. Your guidance to your graduate student is

I. DNA interference should be used in lieu of RNAi.
II. A specific inhibitory peptide to NOX2 translation (protein interference) should be used in lieu of RNAi.
III. RNAi is not 100% efficient and there may be some NOX2 mRNAs that are not degraded.
IV. Synthetic double-stranded RNA should have been used for RNAi, not single-stranded RNA.

- [ ] **A.** I and II.
- [ ] **B.** I, II, and III.
- [ ] **C.** I, II, III, and IV.
- [ ] **D.** II, III, and IV.
- [ ] **E.** III and IV.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending

## 2020-Q39

# 2020-Q39

```yaml
question_id: 2020-Q39
year: 2020
number: 39
stage: Recent
source_markdown: raw/markdown/2020/2020_OpenExam.md
answer_key_status: normal
official_answer_ref: raw/markdown/2020/answer_key.json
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
stem_word_count: 141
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

### 39. A venture capitalist is offering a large cash prize for development of a new assay testing babies for their lifelong cancer risk. He outlines his logic as follows: (1) a genetic predisposition to cancer has been proven through longitudinal studies of families over many generations-he gives the examples of breast and colon carcinomas; (2) genes produce measurable phenotypic changes, so a genetic assay should not be necessary to test for a genetic disease-he gives the example of sweat testing for cystic fibrosis; (3) technologies such as mass spectrometry allow for measurement of analytes with great sensitivity and specificity-he gives the example of newborn testing for lysosomal storage disorders. You decline to compete for this opportunity, because you are not convinced that the investor’s logic is sound. Choose the only TRUE statement from the following arguments used by the venture capitalist:

- [ ] **A.** Cancer is no different from other hereditary traits like sickle cell anemia: the genetic damage is all present at birth, but the effects of disease take time to develop in the body.
- [ ] **B.** In developed countries, the level of infection control and hygiene is too high to allow for cancers historically associated with pathogens such as Epstein-Barr virus and human papillomavirus.
- [ ] **C.** Testing for gene products, such as proteins, is a more reliable indicator of future disease development than sequencing genes themselves, because of DNA methylation.
- [ ] **D.** It is more practical for medical centers to implement a mass spectrometry-based laboratory assay measuring a few dozen analytes, when compared to the resources needed to sequence and analyze the genome of every baby.
- [ ] **E.** A person's risk of cancer will not change based on their diet, lifestyle, or where they live, so results of cancer risk assessment at birth are valid regardless of whether the baby remains in the geographic area of their birth hospital.

## Calibration Review

- Model reviews: pending
- Consensus status: pending
- Reviewer notes: pending
