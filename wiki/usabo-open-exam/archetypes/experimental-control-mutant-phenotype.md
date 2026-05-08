# Experimental Control And Mutant-Phenotype Inference

| Field | Value |
| --- | --- |
| Slug | `experimental_control_mutant_phenotype` |
| Primary subtopic | `lab_methods_biotechnology_molecular_tools` |
| Secondary subtopic | `development_reproduction_embryology` |
| Typical reasoning tags | `experimental_control`, `mechanism_perturbation`, `data_figure_table` |

## Abstract Mechanism

Use a controlled experiment, often involving a mutant or knockdown, to discriminate between two competing mechanistic explanations. The archetype tests both control selection and phenotype-to-mechanism mapping.

## Required Prior Knowledge

- Negative and positive control concepts.
- Loss-of-function vs gain-of-function vs dominant-negative phenotypes.
- Epistasis logic: which mutation acts upstream when double mutants resemble one single mutant.
- Rescue experiments: re-introducing wild-type gene reverses the phenotype if the gene was responsible.
- Off-target controls in CRISPR or RNAi experiments.

## Typical Prompt Setup

- An experiment comparing wild-type with one or more mutants is described, sometimes with a paraphrased panel of phenotype data.
- The question asks which control distinguishes two competing hypotheses, or what mechanism the mutant phenotype implies.
- A Roman variant lists four mechanism interpretations of the same data.

## Correct-Answer Logic

1. State each candidate hypothesis explicitly.
2. Identify which control (vehicle, isogenic wild-type, rescue construct, scrambled siRNA, off-target guide) discriminates them.
3. For epistasis, build the double-mutant prediction under each hypothesis and pick the one that matches.
4. For rescue, confirm that re-introducing the gene reverses the mutant phenotype.

## Distractor Families

- Picking a control that is informative but not decisive between the stated hypotheses.
- Treating "no treatment" as the right control when a vehicle or active control is needed.
- Confusing dominant-negative phenotypes with simple loss-of-function.
- Misordering epistasis relationships when the double mutant resembles the upstream gene's loss.
- Forgetting off-target effects can produce phenocopies.

## Difficulty Knobs

- Provide a paraphrased phenotype table where two hypotheses make overlapping predictions.
- Add a rescue experiment with a partial-function allele.
- Ask which combination of controls is jointly necessary.
- Roman item over four mechanism interpretations of the same panel.

## Safe Original Variants

- Single, double, and rescue genotypes with paraphrased phenotype scores; ask the epistasis order.
- CRISPR scenario asking which off-target control makes the phenotype interpretation safe.
- Roman item over four mechanism inferences from a paraphrased reporter panel.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending

## Related Archetypes

- [molecular-tool-selection](molecular-tool-selection.md)
- [western-nativepage-blot](western-nativepage-blot.md)
