# Ecology Population And Community Model Interpretation

| Field | Value |
| --- | --- |
| Slug | `ecology_population_community_model` |
| Primary subtopic | `population_community_ecology_biodiversity` |
| Secondary subtopic | `ecosystems_productivity_biogeochemical_cycles` |
| Typical reasoning tags | `data_figure_table`, `quantitative_calculation`, `mechanism_perturbation` |

## Abstract Mechanism

Read a population or community model and predict the response to a perturbation. The archetype binds growth-model arithmetic, diversity-metric reasoning, and trophic-cascade logic under one heading because items frequently mix them.

## Required Prior Knowledge

- Exponential growth (dN/dt = rN) and logistic growth (dN/dt = rN(1 − N/K)).
- Life tables, survivorship curves (Type I/II/III).
- Lotka-Volterra predator-prey and competition equations at the qualitative level.
- Diversity metrics: species richness, evenness, Shannon, Simpson.
- Trophic-cascade reasoning: top-down vs bottom-up control.
- r/K selection life-history tradeoffs.

## Typical Prompt Setup

- A population trajectory, life table, or community-composition table is described or paraphrased.
- The question asks the predicted response to a perturbation (predator removal, K change, life-history shift).
- A Roman variant asserts community-level claims about diversity or stability.

## Correct-Answer Logic

1. Identify the model the data fit (exponential, logistic, predator-prey, competition).
2. Translate the perturbation into a parameter change (r, K, predation rate, mortality).
3. Predict directional response of population sizes or community composition.
4. For diversity, compute or order metrics consistent with the data.

## Distractor Families

- Treating per-capita growth rate as total population growth.
- Confusing species richness with diversity.
- Predicting bottom-up effects when the perturbation is top-down.
- Mismatching survivorship curve type with life-history strategy.
- Reading semi-log growth plots as linear.

## Difficulty Knobs

- Provide a perturbation that affects multiple parameters at once.
- Mix population and community models in a Roman item.
- Use a paraphrased trophic cascade with three levels and ask which level absorbs the perturbation.
- Couple to a paraphrased diversity-index calculation.

## Safe Original Variants

- Logistic-growth scenario with mid-trajectory K reduction; ask the new equilibrium.
- Diversity-metric Roman item where each statement compares two communities.
- Trophic-cascade scenario with predator addition; ask the response of plant biomass.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
