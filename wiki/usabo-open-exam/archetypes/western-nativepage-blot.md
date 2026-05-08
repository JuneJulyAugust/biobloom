# Western, NativePAGE, And Blot Interpretation

| Field | Value |
| --- | --- |
| Slug | `western_nativepage_blot` |
| Primary subtopic | `lab_methods_biotechnology_molecular_tools` |
| Typical reasoning tags | `data_figure_table`, `experimental_control` |

## Abstract Mechanism

Gel-based assays separate molecules by size, charge, or conformation. The archetype tests whether the student can match the assay to the biological question and read banding patterns correctly.

| Assay | Separates by | Common biological question |
| --- | --- | --- |
| Western (SDS-PAGE) | Denatured size | Protein presence, expression level, modification shifts. |
| NativePAGE | Native conformation, charge, complex size | Oligomeric state, complex assembly, conformation change. |
| Northern | RNA size | Transcript size and abundance. |
| Southern | DNA size after digest | Genomic structure, copy number. |
| Co-IP / pull-down | Interaction-dependent enrichment | Protein-protein interaction. |

## Required Prior Knowledge

- Denaturing vs native conditions.
- Expected band shifts under post-translational modification or oligomerization.
- Antibody specificity and limits of detection.
- Loading controls and normalization.

## Typical Prompt Setup

- A paraphrased blot panel shows treated vs control lanes.
- The student must identify whether expression, modification, conformation, or interaction is being assayed.
- Distractors compete across assay choices that all look plausible.

## Correct-Answer Logic

1. Identify the matrix conditions (denaturing or native).
2. Identify the detection reagent (antibody class, probe).
3. Map band changes to the biological process being interrogated.
4. Cross-check the loading control.

## Distractor Families

- Calling a NativePAGE shift a size change rather than a conformation change.
- Reading a phospho-shift on Western as a new protein.
- Forgetting that Western detects denatured monomers; complex changes need NativePAGE or co-IP.
- Choosing a Northern when steady-state protein is what changed.

## Difficulty Knobs

- Add a paraphrased loading-control panel that looks consistent only at first glance.
- Pair Western with NativePAGE so the answer requires both panels.
- Force a method-choice step before interpretation: "which assay would distinguish A from B?"

## Safe Original Variants

- Paraphrased two-panel figure where Western shows no change but NativePAGE shows a smear.
- Co-IP scenario forcing the student to identify the right negative control.
- Method-choice item where the experimental question can only be answered by NativePAGE, not Western.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
