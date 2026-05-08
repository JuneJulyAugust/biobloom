# Hardy-Weinberg And Carrier-Frequency Inference

| Field | Value |
| --- | --- |
| Slug | `hardy_weinberg_carrier_frequency` |
| Primary subtopic | `mendelian_genetics_probability` |
| Secondary subtopic | Hardy-Weinberg and population genetics (audit-queue candidate) |
| Typical reasoning tags | `quantitative_calculation`, `roman_statements` |

## Abstract Mechanism

Under Hardy-Weinberg equilibrium, allele and genotype frequencies are linked by p^2, 2pq, q^2 with p + q = 1. The archetype tests two skills: choose the right model (HWE applies vs not), then perform allele-frequency or carrier-frequency arithmetic.

## Required Prior Knowledge

- HWE assumptions: large population, random mating, no selection, no migration, no mutation.
- Conditional probability: given an unaffected sibling, update parental genotype probabilities.
- Recognition of when HWE breaks (selection on a recessive disease still allows q^2 ≈ disease incidence in early generations, but assumptions matter for follow-up).

## Typical Prompt Setup

- Disease incidence q^2 is given; the student must compute carrier frequency 2pq.
- A pedigree gives one affected child; the student must compute next-child carrier risk under HWE for the partner.
- A Roman item asserts which HWE assumption is or is not violated under a stated scenario.

## Correct-Answer Logic

1. Confirm HWE applies to the population in the stem.
2. Compute q from disease incidence q^2.
3. Compute carrier frequency 2pq with p = 1 − q.
4. Apply conditional updates if a partner phenotype is observed.

## Distractor Families

- 2q^2 instead of 2pq.
- p^2 + 2pq instead of carrier frequency.
- Treating q^2 as carrier frequency.
- Forgetting independence when combining two unlinked loci.
- Assuming HWE under explicit selection.

## Difficulty Knobs

- Add conditional update from a healthy sibling (Bayesian step).
- Combine two independent loci.
- Force the student to flag an HWE assumption violation before computing.
- Replace single-answer with Roman statements about assumption status.

## Safe Original Variants

- Population with stated incidence and an asserted partner ancestry; compute child risk under HWE plus conditional update.
- Two-locus version where each locus has its own q; ask combined risk.
- Assumption-violation Roman item with no calculation; the answer is which combination of assumptions still allows HWE.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
