# Calibration Review Consensus: batch-001

Generated from model YAML outputs. This report is for human review; it does not write consensus decisions back to question pages.

## Summary

- Questions reviewed: 25
- Full agreement: 4
- Partial agreement: 16
- Low agreement: 5
- Incomplete: 0

Suggested statuses come from model outputs only. Final page-level statuses, when available, are listed under Human Review Decisions.

## Recommended Review Order

### 1. Model-flagged answer-key issues

- 2007-Q14: full, -, `model_flagged_answer_key_issue`
- 2008-Q44: low, reasoning_tags, difficulty_band, `model_flagged_answer_key_issue`
- 2009-Q21: partial, reasoning_tags, difficulty_band, `model_flagged_answer_key_issue`
- 2011-Q08: partial, subtopics, `model_flagged_answer_key_issue`
- 2013-Q33: partial, reasoning_tags, `model_flagged_answer_key_issue`
- 2018-Q11: low, subtopics, reasoning_tags, format_tags, archetypes, `model_flagged_answer_key_issue`

### 2. Low agreement

- 2019-Q06: low, subtopics, reasoning_tags, format_tags, archetypes, `needs_review`
- 2021-Q35: low, subtopics, reasoning_tags, format_tags, archetypes, `needs_review`
- 2024-Q11: low, reasoning_tags, difficulty_band, archetypes, `needs_review`

### 3. Subtopic / archetype disputes

- 2003-Q05: partial, subtopics, difficulty_band, `needs_review`
- 2005-Q01: partial, subtopics, reasoning_tags, archetypes, `needs_review`
- 2006-Q24: partial, subtopics, reasoning_tags, difficulty_band, `needs_review`
- 2010-Q01: partial, subtopics, reasoning_tags, difficulty_band, `needs_review`
- 2020-Q39: partial, subtopics, reasoning_tags, difficulty_band, archetypes, `needs_review`

### 4. Metadata-only disagreements

- 2005-Q07: partial, reasoning_tags, `needs_review`
- 2006-Q02: partial, reasoning_tags, `needs_review`
- 2014-Q14: partial, format_tags, `needs_review`
- 2016-Q36: partial, reasoning_tags, format_tags, `needs_review`
- 2017-Q37: partial, difficulty_band, `needs_review`
- 2021-Q02: partial, reasoning_tags, `needs_review`
- 2023-Q20: partial, reasoning_tags, format_tags, `needs_review`
- 2024-Q02: partial, difficulty_band, `needs_review`

### 5. Full agreement spot-checks

- 2004-Q17: full, -, `reviewed`
- 2004-Q36: full, -, `reviewed`
- 2004-Q43: full, -, `reviewed`

## Question Comparison

| Question | Agreement | Review bucket | Disputed fields | Model split | Suggested status |
| --- | --- | --- | --- | --- | --- |
| 2003-Q05 | partial | content-dispute | subtopics, difficulty_band | subtopics: claude, gemini -> `dna_replication_chromosomes_telomeres` / codex -> `biomolecules_macromolecules_biochemical_tests`; difficulty_band: codex, claude -> `core_recall` / gemini -> `applied_medium` | needs_review |
| 2004-Q17 | full | full-agreement | - | - | reviewed |
| 2004-Q36 | full | full-agreement | - | - | reviewed |
| 2004-Q43 | full | full-agreement | - | - | reviewed |
| 2005-Q01 | partial | content-dispute | subtopics, reasoning_tags, archetypes | subtopics: claude, gemini -> `lab_methods_biotechnology_molecular_tools` / codex -> `lab_methods_biotechnology_molecular_tools, digestion_nutrition_vitamins_metabolism`; reasoning_tags: claude, gemini -> `[]` / codex -> `cross_topic_integration`; archetypes: claude, gemini -> `[]` / codex -> `molecular_tool_selection` | needs_review |
| 2005-Q07 | partial | metadata-dispute | reasoning_tags | reasoning_tags: codex, gemini -> `[]` / claude -> `mechanism_perturbation` | needs_review |
| 2006-Q02 | partial | metadata-dispute | reasoning_tags | reasoning_tags: codex, gemini -> `[]` / claude -> `mechanism_perturbation` | needs_review |
| 2006-Q24 | partial | content-dispute | subtopics, reasoning_tags, difficulty_band | subtopics: codex, gemini -> `behavior_learning_ethology` / claude -> `behavior_learning_ethology, neurophysiology_muscle_sensory`; reasoning_tags: codex, claude -> `mechanism_perturbation` / gemini -> `[]`; difficulty_band: codex, claude -> `applied_medium` / gemini -> `core_recall` | needs_review |
| 2007-Q14 | full | answer-key | - | - | model_flagged_answer_key_issue |
| 2008-Q44 | low | answer-key | reasoning_tags, difficulty_band | reasoning_tags: codex -> `[]` / claude -> `mechanism_perturbation` / gemini -> `negation_trap`; difficulty_band: codex, gemini -> `core_recall` / claude -> `applied_medium` | model_flagged_answer_key_issue |
| 2009-Q21 | partial | answer-key | reasoning_tags, difficulty_band | reasoning_tags: codex, gemini -> `[]` / claude -> `mechanism_perturbation`; difficulty_band: codex, claude -> `core_recall` / gemini -> `applied_medium` | model_flagged_answer_key_issue |
| 2010-Q01 | partial | content-dispute | subtopics, reasoning_tags, difficulty_band | subtopics: codex, gemini -> `biomolecules_macromolecules_biochemical_tests` / claude -> `biomolecules_macromolecules_biochemical_tests, protein_structure_amino_acids_enzymes`; reasoning_tags: claude, gemini -> `cross_topic_integration` / codex -> `[]`; difficulty_band: claude, gemini -> `core_recall` / codex -> `applied_medium` | needs_review |
| 2011-Q08 | partial | answer-key | subtopics | subtopics: codex, gemini -> `organelles_cytoskeleton_intracellular_trafficking` / claude -> `organelles_cytoskeleton_intracellular_trafficking, photosynthesis_pigments_carbon_fixation` | model_flagged_answer_key_issue |
| 2013-Q33 | partial | answer-key | reasoning_tags | reasoning_tags: codex, gemini -> `[]` / claude -> `mechanism_perturbation` | model_flagged_answer_key_issue |
| 2014-Q14 | partial | metadata-dispute | format_tags | format_tags: codex, gemini -> `select_all_multi_answer, tf_subbubbled` / claude -> `tf_subbubbled` | needs_review |
| 2016-Q36 | partial | metadata-dispute | reasoning_tags, format_tags | reasoning_tags: codex, gemini -> `experimental_control, mechanism_perturbation` / claude -> `mechanism_perturbation, roman_statements, cross_topic_integration`; format_tags: claude, gemini -> `select_all_multi_answer` / codex -> `select_all_multi_answer, long_stem` | needs_review |
| 2017-Q37 | partial | metadata-dispute | difficulty_band | difficulty_band: claude, gemini -> `applied_medium` / codex -> `core_recall` | needs_review |
| 2018-Q11 | low | answer-key | subtopics, reasoning_tags, format_tags, archetypes | subtopics: codex, gemini -> `plant_hormones_tropisms_environmental_responses` / claude -> `plant_hormones_tropisms_environmental_responses, cell_signaling_receptors_second_messengers`; reasoning_tags: gemini -> `mechanism_perturbation` / claude -> `mechanism_perturbation, roman_statements, pathway_directionality` / codex -> `roman_statements, mechanism_perturbation, pathway_directionality, visual_spatial`; format_tags: codex, claude -> `single_answer` / gemini -> `roman_statements`; archetypes: codex, claude -> `pathway_directionality_inverse` / gemini -> `experimental_control_mutant_phenotype` | model_flagged_answer_key_issue |
| 2019-Q06 | low | low-agreement | subtopics, reasoning_tags, format_tags, archetypes | subtopics: codex, claude -> `lab_methods_biotechnology_molecular_tools, transcription_translation_gene_regulation` / gemini -> `lab_methods_biotechnology_molecular_tools`; reasoning_tags: codex, claude -> `roman_statements, experimental_control` / gemini -> `experimental_control`; format_tags: gemini -> `roman_statements` / claude -> `single_answer` / codex -> `single_answer, long_stem`; archetypes: codex, gemini -> `molecular_tool_selection` / claude -> `molecular_tool_selection, experimental_control_mutant_phenotype` | needs_review |
| 2020-Q39 | partial | content-dispute | subtopics, reasoning_tags, difficulty_band, archetypes | subtopics: codex, claude -> `cell_cycle_meiosis_cancer_checkpoints, lab_methods_biotechnology_molecular_tools` / gemini -> `lab_methods_biotechnology_molecular_tools`; reasoning_tags: codex, gemini -> `cross_topic_integration` / claude -> `experimental_control, cross_topic_integration`; difficulty_band: claude, gemini -> `modern_medium` / codex -> `applied_medium`; archetypes: codex, gemini -> `molecular_tool_selection` / claude -> `[]` | needs_review |
| 2021-Q02 | partial | metadata-dispute | reasoning_tags | reasoning_tags: codex, gemini -> `visual_spatial, mechanism_perturbation` / claude -> `visual_spatial, mechanism_perturbation, experimental_control` | needs_review |
| 2021-Q35 | low | low-agreement | subtopics, reasoning_tags, format_tags, archetypes | subtopics: gemini -> `transcription_translation_gene_regulation, development_reproduction_embryology` / codex -> `transcription_translation_gene_regulation, evolution_selection_adaptation_speciation` / claude -> `transcription_translation_gene_regulation, evolution_selection_adaptation_speciation, development_reproduction_embryology`; reasoning_tags: codex -> `quantitative_data_interpretation, visual_spatial, experimental_control, roman_statements, cross_topic_integration, pathway_directionality` / gemini -> `roman_statements, quantitative_data_interpretation, cross_topic_integration` / claude -> `roman_statements, quantitative_data_interpretation, mechanism_perturbation, cross_topic_integration`; format_tags: codex, claude -> `single_answer, long_stem` / gemini -> `select_all_multi_answer`; archetypes: gemini -> `[]` / claude -> `experimental_control_mutant_phenotype` / codex -> `pathway_directionality_inverse` | needs_review |
| 2023-Q20 | partial | metadata-dispute | reasoning_tags, format_tags | reasoning_tags: codex, gemini -> `[]` / claude -> `visual_spatial`; format_tags: claude, gemini -> `single_answer, shared_stem` / codex -> `single_answer` | needs_review |
| 2024-Q02 | partial | metadata-dispute | difficulty_band | difficulty_band: codex, gemini -> `modern_medium` / claude -> `applied_medium` | needs_review |
| 2024-Q11 | low | low-agreement | reasoning_tags, difficulty_band, archetypes | reasoning_tags: claude -> `mechanism_perturbation, visual_spatial, cross_topic_integration` / gemini -> `visual_spatial, mechanism_perturbation` / codex -> `visual_spatial, mechanism_perturbation, experimental_control`; difficulty_band: codex, claude -> `modern_medium` / gemini -> `upper_bound_hard`; archetypes: codex, claude -> `[]` / gemini -> `experimental_control_mutant_phenotype` | needs_review |

## Human Review Decisions

| Question | Final status | Final subtopics | Final archetypes |
| --- | --- | --- | --- |
| 2003-Q05 | reviewed | dna_replication_chromosomes_telomeres | [] |
| 2004-Q17 | reviewed | evolution_selection_adaptation_speciation | [] |
| 2004-Q36 | reviewed | ecosystems_productivity_biogeochemical_cycles | [] |
| 2004-Q43 | reviewed | plant_tissues_xylem_phloem_water_transport | [] |
| 2005-Q01 | reviewed | lab_methods_biotechnology_molecular_tools, digestion_nutrition_vitamins_metabolism | [] |
| 2005-Q07 | reviewed | evolution_selection_adaptation_speciation | [] |
| 2006-Q02 | reviewed | biomolecules_macromolecules_biochemical_tests | [] |
| 2006-Q24 | reviewed | behavior_learning_ethology, neurophysiology_muscle_sensory | [] |
| 2007-Q14 | excluded | pedigrees_inheritance_modes | pedigree_inheritance_mode |
| 2008-Q44 | reviewed | evolution_selection_adaptation_speciation | [] |
| 2009-Q21 | reviewed | transcription_translation_gene_regulation | [] |
| 2010-Q01 | reviewed | biomolecules_macromolecules_biochemical_tests, protein_structure_amino_acids_enzymes | [] |
| 2011-Q08 | excluded | organelles_cytoskeleton_intracellular_trafficking, photosynthesis_pigments_carbon_fixation | [] |
| 2013-Q33 | answer_key_missing | behavior_learning_ethology | [] |
| 2014-Q14 | reviewed | plant_reproduction_development_life_cycles | abc_flower_development |
| 2016-Q36 | reviewed | transcription_translation_gene_regulation | experimental_control_mutant_phenotype |
| 2017-Q37 | reviewed | dna_replication_chromosomes_telomeres | [] |
| 2018-Q11 | answer_key_biology_ambiguous | plant_hormones_tropisms_environmental_responses, cell_signaling_receptors_second_messengers | pathway_directionality_inverse, experimental_control_mutant_phenotype |
| 2019-Q06 | reviewed | lab_methods_biotechnology_molecular_tools, transcription_translation_gene_regulation | molecular_tool_selection |
| 2020-Q39 | reviewed | lab_methods_biotechnology_molecular_tools, cell_cycle_meiosis_cancer_checkpoints | molecular_tool_selection |
| 2021-Q02 | reviewed | organelles_cytoskeleton_intracellular_trafficking, lab_methods_biotechnology_molecular_tools | western_nativepage_blot |
| 2021-Q35 | reviewed | transcription_translation_gene_regulation, evolution_selection_adaptation_speciation, development_reproduction_embryology | [] |
| 2023-Q20 | reviewed | cardiovascular_respiratory_renal | [] |
| 2024-Q02 | reviewed | lab_methods_biotechnology_molecular_tools, protein_structure_amino_acids_enzymes | western_nativepage_blot |
| 2024-Q11 | reviewed | plant_hormones_tropisms_environmental_responses | [] |

## Details

### 2003-Q05

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, difficulty_band

Majority values:

- `subtopics`: `dna_replication_chromosomes_telomeres`
- `reasoning_tags`: `quantitative_calculation`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `subtopics`:
  - `dna_replication_chromosomes_telomeres`: claude, gemini
  - `biomolecules_macromolecules_biochemical_tests`: codex
- `difficulty_band`:
  - `core_recall`: codex, claude
  - `applied_medium`: gemini

### 2004-Q17

- Agreement: `full`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `reviewed`
- Disputed fields: -

Majority values:

- `subtopics`: `evolution_selection_adaptation_speciation`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

### 2004-Q36

- Agreement: `full`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `reviewed`
- Disputed fields: -

Majority values:

- `subtopics`: `ecosystems_productivity_biogeochemical_cycles`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

### 2004-Q43

- Agreement: `full`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `reviewed`
- Disputed fields: -

Majority values:

- `subtopics`: `plant_tissues_xylem_phloem_water_transport`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

### 2005-Q01

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, archetypes

Majority values:

- `subtopics`: `lab_methods_biotechnology_molecular_tools`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `subtopics`:
  - `lab_methods_biotechnology_molecular_tools`: claude, gemini
  - `lab_methods_biotechnology_molecular_tools, digestion_nutrition_vitamins_metabolism`: codex
- `reasoning_tags`:
  - `[]`: claude, gemini
  - `cross_topic_integration`: codex
- `archetypes`:
  - `[]`: claude, gemini
  - `molecular_tool_selection`: codex

### 2005-Q07

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags

Majority values:

- `subtopics`: `evolution_selection_adaptation_speciation`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex, gemini
  - `mechanism_perturbation`: claude

### 2006-Q02

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags

Majority values:

- `subtopics`: `biomolecules_macromolecules_biochemical_tests`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex, gemini
  - `mechanism_perturbation`: claude

### 2006-Q24

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, difficulty_band

Majority values:

- `subtopics`: `behavior_learning_ethology`
- `reasoning_tags`: `mechanism_perturbation`
- `format_tags`: `single_answer`
- `difficulty_band`: `applied_medium`
- `archetypes`: `[]`

Model choices for disputed fields:

- `subtopics`:
  - `behavior_learning_ethology`: codex, gemini
  - `behavior_learning_ethology, neurophysiology_muscle_sensory`: claude
- `reasoning_tags`:
  - `mechanism_perturbation`: codex, claude
  - `[]`: gemini
- `difficulty_band`:
  - `applied_medium`: codex, claude
  - `core_recall`: gemini

### 2007-Q14

- Agreement: `full`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: -

Majority values:

- `subtopics`: `pedigrees_inheritance_modes`
- `reasoning_tags`: `visual_spatial, roman_statements`
- `format_tags`: `single_answer`
- `difficulty_band`: `applied_medium`
- `archetypes`: `pedigree_inheritance_mode`

### 2008-Q44

- Agreement: `low`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: reasoning_tags, difficulty_band

Majority values:

- `subtopics`: `evolution_selection_adaptation_speciation`
- `reasoning_tags`: `no majority`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex
  - `mechanism_perturbation`: claude
  - `negation_trap`: gemini
- `difficulty_band`:
  - `core_recall`: codex, gemini
  - `applied_medium`: claude

### 2009-Q21

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: reasoning_tags, difficulty_band

Majority values:

- `subtopics`: `transcription_translation_gene_regulation`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex, gemini
  - `mechanism_perturbation`: claude
- `difficulty_band`:
  - `core_recall`: codex, claude
  - `applied_medium`: gemini

### 2010-Q01

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, difficulty_band

Majority values:

- `subtopics`: `biomolecules_macromolecules_biochemical_tests`
- `reasoning_tags`: `cross_topic_integration`
- `format_tags`: `select_all_multi_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `subtopics`:
  - `biomolecules_macromolecules_biochemical_tests`: codex, gemini
  - `biomolecules_macromolecules_biochemical_tests, protein_structure_amino_acids_enzymes`: claude
- `reasoning_tags`:
  - `cross_topic_integration`: claude, gemini
  - `[]`: codex
- `difficulty_band`:
  - `core_recall`: claude, gemini
  - `applied_medium`: codex

### 2011-Q08

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: subtopics

Majority values:

- `subtopics`: `organelles_cytoskeleton_intracellular_trafficking`
- `reasoning_tags`: `negation_trap`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `subtopics`:
  - `organelles_cytoskeleton_intracellular_trafficking`: codex, gemini
  - `organelles_cytoskeleton_intracellular_trafficking, photosynthesis_pigments_carbon_fixation`: claude

### 2013-Q33

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: reasoning_tags

Majority values:

- `subtopics`: `behavior_learning_ethology`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex, gemini
  - `mechanism_perturbation`: claude

### 2014-Q14

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: format_tags

Majority values:

- `subtopics`: `plant_reproduction_development_life_cycles`
- `reasoning_tags`: `mechanism_perturbation`
- `format_tags`: `select_all_multi_answer, tf_subbubbled`
- `difficulty_band`: `applied_medium`
- `archetypes`: `abc_flower_development`

Model choices for disputed fields:

- `format_tags`:
  - `select_all_multi_answer, tf_subbubbled`: codex, gemini
  - `tf_subbubbled`: claude

### 2016-Q36

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags, format_tags

Majority values:

- `subtopics`: `transcription_translation_gene_regulation`
- `reasoning_tags`: `experimental_control, mechanism_perturbation`
- `format_tags`: `select_all_multi_answer`
- `difficulty_band`: `upper_bound_hard`
- `archetypes`: `experimental_control_mutant_phenotype`

Model choices for disputed fields:

- `reasoning_tags`:
  - `experimental_control, mechanism_perturbation`: codex, gemini
  - `mechanism_perturbation, roman_statements, cross_topic_integration`: claude
- `format_tags`:
  - `select_all_multi_answer`: claude, gemini
  - `select_all_multi_answer, long_stem`: codex

### 2017-Q37

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: difficulty_band

Majority values:

- `subtopics`: `dna_replication_chromosomes_telomeres`
- `reasoning_tags`: `quantitative_calculation`
- `format_tags`: `single_answer`
- `difficulty_band`: `applied_medium`
- `archetypes`: `[]`

Model choices for disputed fields:

- `difficulty_band`:
  - `applied_medium`: claude, gemini
  - `core_recall`: codex

### 2018-Q11

- Agreement: `low`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `model_flagged_answer_key_issue`
- Disputed fields: subtopics, reasoning_tags, format_tags, archetypes

Majority values:

- `subtopics`: `plant_hormones_tropisms_environmental_responses`
- `reasoning_tags`: `no majority`
- `format_tags`: `single_answer`
- `difficulty_band`: `upper_bound_hard`
- `archetypes`: `pathway_directionality_inverse`

Model choices for disputed fields:

- `subtopics`:
  - `plant_hormones_tropisms_environmental_responses`: codex, gemini
  - `plant_hormones_tropisms_environmental_responses, cell_signaling_receptors_second_messengers`: claude
- `reasoning_tags`:
  - `mechanism_perturbation`: gemini
  - `mechanism_perturbation, roman_statements, pathway_directionality`: claude
  - `roman_statements, mechanism_perturbation, pathway_directionality, visual_spatial`: codex
- `format_tags`:
  - `single_answer`: codex, claude
  - `roman_statements`: gemini
- `archetypes`:
  - `pathway_directionality_inverse`: codex, claude
  - `experimental_control_mutant_phenotype`: gemini

### 2019-Q06

- Agreement: `low`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, format_tags, archetypes

Majority values:

- `subtopics`: `lab_methods_biotechnology_molecular_tools, transcription_translation_gene_regulation`
- `reasoning_tags`: `experimental_control, roman_statements`
- `format_tags`: `no majority`
- `difficulty_band`: `modern_medium`
- `archetypes`: `molecular_tool_selection`

Model choices for disputed fields:

- `subtopics`:
  - `lab_methods_biotechnology_molecular_tools, transcription_translation_gene_regulation`: codex, claude
  - `lab_methods_biotechnology_molecular_tools`: gemini
- `reasoning_tags`:
  - `roman_statements, experimental_control`: codex, claude
  - `experimental_control`: gemini
- `format_tags`:
  - `roman_statements`: gemini
  - `single_answer`: claude
  - `single_answer, long_stem`: codex
- `archetypes`:
  - `molecular_tool_selection`: codex, gemini
  - `molecular_tool_selection, experimental_control_mutant_phenotype`: claude

### 2020-Q39

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, difficulty_band, archetypes

Majority values:

- `subtopics`: `lab_methods_biotechnology_molecular_tools, cell_cycle_meiosis_cancer_checkpoints`
- `reasoning_tags`: `cross_topic_integration`
- `format_tags`: `single_answer, long_stem`
- `difficulty_band`: `modern_medium`
- `archetypes`: `molecular_tool_selection`

Model choices for disputed fields:

- `subtopics`:
  - `cell_cycle_meiosis_cancer_checkpoints, lab_methods_biotechnology_molecular_tools`: codex, claude
  - `lab_methods_biotechnology_molecular_tools`: gemini
- `reasoning_tags`:
  - `cross_topic_integration`: codex, gemini
  - `experimental_control, cross_topic_integration`: claude
- `difficulty_band`:
  - `modern_medium`: claude, gemini
  - `applied_medium`: codex
- `archetypes`:
  - `molecular_tool_selection`: codex, gemini
  - `[]`: claude

### 2021-Q02

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags

Majority values:

- `subtopics`: `organelles_cytoskeleton_intracellular_trafficking, lab_methods_biotechnology_molecular_tools`
- `reasoning_tags`: `visual_spatial, mechanism_perturbation`
- `format_tags`: `single_answer`
- `difficulty_band`: `modern_medium`
- `archetypes`: `western_nativepage_blot`

Model choices for disputed fields:

- `reasoning_tags`:
  - `visual_spatial, mechanism_perturbation`: codex, gemini
  - `visual_spatial, mechanism_perturbation, experimental_control`: claude

### 2021-Q35

- Agreement: `low`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: subtopics, reasoning_tags, format_tags, archetypes

Majority values:

- `subtopics`: `no majority`
- `reasoning_tags`: `no majority`
- `format_tags`: `single_answer, long_stem`
- `difficulty_band`: `upper_bound_hard`
- `archetypes`: `no majority`

Model choices for disputed fields:

- `subtopics`:
  - `transcription_translation_gene_regulation, development_reproduction_embryology`: gemini
  - `transcription_translation_gene_regulation, evolution_selection_adaptation_speciation`: codex
  - `transcription_translation_gene_regulation, evolution_selection_adaptation_speciation, development_reproduction_embryology`: claude
- `reasoning_tags`:
  - `quantitative_data_interpretation, visual_spatial, experimental_control, roman_statements, cross_topic_integration, pathway_directionality`: codex
  - `roman_statements, quantitative_data_interpretation, cross_topic_integration`: gemini
  - `roman_statements, quantitative_data_interpretation, mechanism_perturbation, cross_topic_integration`: claude
- `format_tags`:
  - `single_answer, long_stem`: codex, claude
  - `select_all_multi_answer`: gemini
- `archetypes`:
  - `[]`: gemini
  - `experimental_control_mutant_phenotype`: claude
  - `pathway_directionality_inverse`: codex

### 2023-Q20

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags, format_tags

Majority values:

- `subtopics`: `cardiovascular_respiratory_renal`
- `reasoning_tags`: `[]`
- `format_tags`: `single_answer, shared_stem`
- `difficulty_band`: `core_recall`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `[]`: codex, gemini
  - `visual_spatial`: claude
- `format_tags`:
  - `single_answer, shared_stem`: claude, gemini
  - `single_answer`: codex

### 2024-Q02

- Agreement: `partial`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: difficulty_band

Majority values:

- `subtopics`: `lab_methods_biotechnology_molecular_tools, protein_structure_amino_acids_enzymes`
- `reasoning_tags`: `visual_spatial, experimental_control`
- `format_tags`: `single_answer`
- `difficulty_band`: `modern_medium`
- `archetypes`: `western_nativepage_blot`

Model choices for disputed fields:

- `difficulty_band`:
  - `modern_medium`: codex, gemini
  - `applied_medium`: claude

### 2024-Q11

- Agreement: `low`
- Models present: claude, codex, gemini
- Missing models: -
- Suggested status: `needs_review`
- Disputed fields: reasoning_tags, difficulty_band, archetypes

Majority values:

- `subtopics`: `plant_hormones_tropisms_environmental_responses`
- `reasoning_tags`: `no majority`
- `format_tags`: `single_answer`
- `difficulty_band`: `modern_medium`
- `archetypes`: `[]`

Model choices for disputed fields:

- `reasoning_tags`:
  - `mechanism_perturbation, visual_spatial, cross_topic_integration`: claude
  - `visual_spatial, mechanism_perturbation`: gemini
  - `visual_spatial, mechanism_perturbation, experimental_control`: codex
- `difficulty_band`:
  - `modern_medium`: codex, claude
  - `upper_bound_hard`: gemini
- `archetypes`:
  - `[]`: codex, claude
  - `experimental_control_mutant_phenotype`: gemini

