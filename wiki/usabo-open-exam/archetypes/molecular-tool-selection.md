# Modern Molecular Tool Selection

| Field | Value |
| --- | --- |
| Slug | `molecular_tool_selection` |
| Primary subtopic | `lab_methods_biotechnology_molecular_tools` |
| Typical reasoning tags | `experimental_control`, `mechanism_perturbation`, `cross_topic_integration` |

## Abstract Mechanism

The student must choose the molecular tool that answers a stated experimental question. The archetype tests both knowledge of method capabilities and discrimination among similar tools.

## Tool Inventory

| Tool | What it actually measures or manipulates |
| --- | --- |
| PCR / endpoint | Presence of a target sequence, qualitative. |
| qPCR | Relative or absolute transcript abundance. |
| RT-PCR | Reverse transcription of RNA before PCR; combine with qPCR for expression. |
| RNA-seq | Genome-wide transcript abundance and isoform structure. |
| ChIP-seq | Protein-DNA binding sites genome-wide. |
| ATAC-seq | Chromatin accessibility. |
| Ribosome profiling | Translation rate by footprinting. |
| Sanger sequencing | Single-locus sequence verification. |
| Next-gen sequencing | Bulk sequencing for variants, structure, or expression. |
| CRISPR-Cas9 | Targeted edit (knockout, knock-in, base edit). |
| RNAi / shRNA / siRNA | Transient transcript knockdown. |
| Cre-Lox | Conditional, tissue-specific deletion. |
| Mass spec / proteomics | Peptide identity and abundance. |
| FACS / flow | Cell-population sorting and quantification by markers. |
| Fluorescence microscopy | Spatial localization. |
| Single-cell RNA-seq | Per-cell transcript profile and population heterogeneity. |

## Required Prior Knowledge

- What each tool measures vs manipulates.
- Detection thresholds and dynamic ranges.
- Time scales: transient vs stable, reversible vs permanent.
- Pairing rules: when one tool requires another upstream (e.g., RT before qPCR).

## Typical Prompt Setup

- A biological question is stated; four candidate tools are listed.
- Sometimes the prompt specifies a partial dataset and asks for the next experiment.
- Sometimes a Roman item asks which combination of tools best answers the question.

## Correct-Answer Logic

1. Restate the biological quantity being asked about (DNA, RNA, protein, interaction, localization, fate).
2. Eliminate tools that measure the wrong molecule.
3. Among remaining candidates, choose by required resolution and time scale.
4. Confirm the chosen tool produces the data shown or asked about.

## Distractor Families

- Picking PCR when the answer needs protein.
- Picking knockout when knockdown is more appropriate (transient effect required).
- Picking single-cell methods when the question only needs bulk.
- Confusing ChIP-seq with ATAC-seq.

## Difficulty Knobs

- Pair tools so the answer requires picking two methods in sequence.
- Add a Recent-style figure that constrains which tool produced it.
- Constrain by ethical or technical limits (e.g., human in vivo vs cell line).

## Safe Original Variants

- Ribosome profiling vs RNA-seq scenario where both transcript abundance and translation rate matter.
- Cre-Lox scenario where a constitutive knockout is lethal but a tissue-specific deletion answers the question.
- Method-choice item that excludes CRISPR by requiring transient, reversible perturbation.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
