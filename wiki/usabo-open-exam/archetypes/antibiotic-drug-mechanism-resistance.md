# Antibiotic And Drug Mechanism Plus Resistance

| Field | Value |
| --- | --- |
| Slug | `antibiotic_drug_mechanism_resistance` |
| Primary subtopic | `microbiology_viruses_bacteria_pathogens` |
| Secondary subtopic | `lab_methods_biotechnology_molecular_tools` |
| Typical reasoning tags | `mechanism_perturbation`, `cross_topic_integration` |

## Abstract Mechanism

Match a drug to its molecular target, then predict how resistance emerges from a target mutation, an efflux pump, an enzymatic deactivator, or a bypass pathway. The archetype tests both pharmacology mapping and evolutionary logic.

## Required Prior Knowledge

- Major antibiotic classes and targets:
  - Cell-wall synthesis: β-lactams (PBPs), vancomycin (D-Ala-D-Ala).
  - Protein synthesis: aminoglycosides, tetracyclines, macrolides, chloramphenicol, oxazolidinones.
  - DNA/RNA synthesis: fluoroquinolones (DNA gyrase), rifamycins (RNA polymerase).
  - Folate pathway: sulfonamides, trimethoprim.
- Resistance mechanisms: target modification, enzymatic inactivation, efflux pumps, reduced uptake, bypass enzymes.
- Plasmid-borne resistance and horizontal gene transfer.
- Bactericidal vs bacteriostatic distinction.

## Typical Prompt Setup

- A clinical or experimental scenario states a drug effect or a resistance phenotype.
- The question asks the molecular target, or which resistance mechanism explains the observation.
- A Roman variant pairs each statement with a different resistance mechanism.

## Correct-Answer Logic

1. Identify the drug class from the named target or chemical clue.
2. Map the target to the bacterial process (cell wall, ribosome, nucleic acid, folate).
3. For resistance, ask which mechanism the data support: target mutation alters affinity, enzyme cleaves the drug, efflux lowers intracellular concentration, bypass enzyme replaces the inhibited step.
4. Combine with horizontal-gene-transfer reasoning if a plasmid is involved.

## Distractor Families

- Confusing β-lactam and vancomycin targets, both cell-wall but distinct.
- Picking efflux when the data show enzymatic inactivation (and vice versa).
- Treating bactericidal drugs as bacteriostatic.
- Mismatching ribosomal subunit (30S vs 50S) with antibiotic class.
- Forgetting that some resistance mechanisms confer cross-resistance within a class.

## Difficulty Knobs

- Provide a paraphrased zone-of-inhibition or MIC table.
- Pair drug with a resistance plasmid that requires conjugation reasoning.
- Ask which combination of two drugs is synergistic vs antagonistic.
- Roman item over four resistance mechanisms with one inconsistent with the data.

## Safe Original Variants

- MIC table across wild-type and resistant strains; ask which mechanism best explains the shift.
- β-lactamase scenario asking which inhibitor restores activity.
- Roman item over four target-class claims given a paraphrased drug structure.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
