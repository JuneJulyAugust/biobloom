# ABC Flower-Development Mutants

| Field | Value |
| --- | --- |
| Slug | `abc_flower_development` |
| Primary subtopic | `plant_reproduction_development_life_cycles` |
| Typical reasoning tags | `mechanism_perturbation`, `roman_statements`, `experimental_control` |

## Abstract Mechanism

The ABC model assigns floral organ identity in four whorls based on overlapping expression of class A, B, and C genes:

- A alone → sepals (whorl 1)
- A + B → petals (whorl 2)
- B + C → stamens (whorl 3)
- C alone → carpels (whorl 4)

A and C are mutually antagonistic: loss of A expands C; loss of C expands A.

## Required Prior Knowledge

- ABC default expression domains.
- Mutual antagonism between A and C.
- Effects of single, double, and triple loss-of-function mutations.
- (When tested) extension to E-class genes that complete identity specification.

## Typical Prompt Setup

- A loss-of-function mutant in one class is described; predict identity of all four whorls.
- A double mutant is described; predict identity.
- A Roman item asserts identity in different whorls under specified mutants.

## Correct-Answer Logic

1. Write A, B, C expression domains for wild type.
2. Apply each mutation to remove its class.
3. Apply A↔C antagonism: where A is lost, C extends; where C is lost, A extends.
4. Re-derive whorl identity.

## Distractor Families

- Forgetting A↔C antagonism, leaving whorls "empty."
- Predicting petals where A or B is missing.
- Treating B loss as identical to A or C loss.
- Mismatching whorl number to identity in non-Arabidopsis floral diagrams.

## Difficulty Knobs

- Add a double or triple mutant.
- Use a non-Arabidopsis floral plan to test the mapping.
- Embed the question in a Roman-statement format with whorl-specific claims.
- Couple to an experiment (e.g., conditional knockdown) and ask for the rescue phenotype.

## Safe Original Variants

- A B-class loss combined with a partial C-class hypomorph; ask for whorl 3 identity.
- Roman item across whorls 1-4 in a wild-type plant where only one statement is wrong.
- Conditional rescue scenario where a tissue-specific promoter restores B in whorl 3 only.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
