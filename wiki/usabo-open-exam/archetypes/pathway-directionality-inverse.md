# Pathway Directionality And Inverse Problems

| Field | Value |
| --- | --- |
| Slug | `pathway_directionality_inverse` |
| Primary subtopic | spans `cell_signaling_receptors_second_messengers`, `transcription_translation_gene_regulation`, `endocrine_feedback_homeostasis`, `cellular_respiration_etc_atp_synthesis` |
| Typical reasoning tags | `pathway_directionality`, `mechanism_perturbation`, `cross_topic_integration` |

## Abstract Mechanism

Treat any cascade as a directed graph: cause → intermediate → effect. Two question modes share the same graph and reward different traversal directions:

- **Forward problem.** Given an upstream change, predict the downstream output.
- **Inverse problem.** Given a downstream observation or block, identify which upstream node is responsible or which intermediate is missing.

The archetype tests whether the student draws the graph before reading the options. Most cascade items in the 2014-2024 corpus reward the inverse direction at least once.

## Required Prior Knowledge

- The canonical cascades from the [solving protocols](../strategies/solving-protocols.md) skill inventory: hormone axes (HPA, HPT, HPG), signal transduction families (GPCR, RTK, cytokine), oxidative phosphorylation, glycolysis ↔ gluconeogenesis switch, immune-cell activation, blood clotting, cell-cycle checkpoints.
- Causality direction at each node and conservation rules (mass, charge, ligand-receptor stoichiometry).
- Distinction between block (loss-of-function) and clamp (constitutive activation) perturbations.

## Typical Prompt Setup

- A pathway is described or shown.
- The question asks which step is blocked given downstream observations, or what downstream phenotype follows from blocking a stated step.
- A Roman variant lists multiple downstream consequences; the student picks the consistent set.

## Correct-Answer Logic

1. Draw the cascade as nodes and arrows. Two arrows often suffice.
2. State the invariant at each node (mass balance, charge balance, ligand requirement).
3. For a forward problem: walk the arrows from the perturbed node to the output.
4. For an inverse problem: identify which upstream lesion produces the observed output and rules out the other candidates.
5. Cross-check that no option violates an invariant at any node.

## Distractor Families

- `direction_reversal`: same chain in reverse order (heart blood flow; hormone cascade I/II/III).
- `half_mechanism`: option states the upstream change correctly but the downstream consequence wrong.
- `scope_wrong`: pathway exists in a different tissue or organism than the stem implies.
- `spurious_causation`: real cause paired with a wrong reason.

## Difficulty Knobs

- Add a feedback loop so multiple lesions produce the same surface phenotype; force the student to use a second clue.
- Couple two cascades and ask which lesion is consistent with both.
- Mix forward and inverse direction in a Roman item.
- Pair with a paraphrased experimental panel so the student must integrate `experimental_control` reasoning.

## Safe Original Variants

- HPA-axis lesion at three candidate levels; a paraphrased lab panel rules out two.
- GPCR cascade with a constitutive Gαs and a downstream phosphodiesterase mutation; predict cAMP and downstream effect.
- Calvin-cycle-and-light-reaction inverse problem: given a drop in 3-PGA, identify which step is blocked.
- Roman item over four downstream effects of a stated coagulation-cascade lesion.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending

## Related Pages

- [../strategies/solving-protocols.md](../strategies/solving-protocols.md) §"Mechanism Items" and skill 4 (pathway directionality).
- [experimental-control-mutant-phenotype](experimental-control-mutant-phenotype.md)
