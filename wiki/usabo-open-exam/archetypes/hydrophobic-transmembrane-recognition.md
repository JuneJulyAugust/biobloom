# Hydrophobic Transmembrane Sequence Recognition

| Field | Value |
| --- | --- |
| Slug | `hydrophobic_transmembrane_recognition` |
| Primary subtopic | `protein_structure_amino_acids_enzymes` |
| Secondary subtopic | `membrane_structure_fluidity_permeability` |
| Typical reasoning tags | `data_figure_table`, `mechanism_perturbation` |

## Abstract Mechanism

Predict which segment of a protein crosses the lipid bilayer by recognizing a stretch of ~20 hydrophobic residues. The archetype tests amino-acid chemistry, hydropathy plots, and the link from primary sequence to membrane topology.

## Required Prior Knowledge

- Hydrophobic vs hydrophilic amino-acid groups: G/A/V/L/I/M/F/W/Y/C tend hydrophobic; D/E/K/R/H/Q/N/S/T tend hydrophilic.
- Alpha-helical span of ~20 residues to cross a 30 Å bilayer.
- Hydropathy index conventions (Kyte-Doolittle).
- Signal peptides vs membrane-anchor segments.
- Single-pass vs multi-pass membrane proteins.

## Typical Prompt Setup

- A short amino-acid sequence is shown, sometimes alongside a paraphrased hydropathy plot.
- The question asks which segment is the transmembrane region, or how many transmembrane spans the protein has.
- A Roman variant lists claims about segment hydrophobicity.

## Correct-Answer Logic

1. Walk the sequence in 18-22 residue windows, tagging hydrophobic vs hydrophilic.
2. Identify each window with predominantly hydrophobic residues bordered by hydrophilic regions.
3. Confirm the span is consistent with α-helical bilayer crossing length.
4. Count spans for multi-pass classification.

## Distractor Families

- Choosing a short hydrophobic patch (under ~15 residues) as transmembrane.
- Picking a polar segment because it contains a single bulky residue.
- Counting signal peptides as a transmembrane span.
- Treating glycine and proline residues as universally helix-incompatible without considering context.

## Difficulty Knobs

- Provide multiple candidate windows of similar hydrophobicity but different lengths.
- Pair with a topology question requiring correct N-terminus orientation.
- Include a signal peptide that is later cleaved; ask the final number of spans.
- Add a paraphrased hydropathy plot whose axes are not labelled, forcing inference.

## Safe Original Variants

- Sequence with three hydrophobic stretches; ask the most likely number of transmembrane spans.
- Hydropathy-plot scenario asking which segment crosses the bilayer.
- Roman item over four claims about residue-class composition.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
