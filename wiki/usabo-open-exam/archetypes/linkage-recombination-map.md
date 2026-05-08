# Linkage And Recombination Map Reasoning

| Field | Value |
| --- | --- |
| Slug | `linkage_recombination_map` |
| Primary subtopic | `linkage_recombination_map_distance` |
| Secondary subtopic | `mendelian_genetics_probability` |
| Typical reasoning tags | `quantitative_calculation`, `data_figure_table` |

## Abstract Mechanism

Treat recombinant frequency as map distance, with two corrections: distances above 50 centimorgans saturate at independent assortment, and double crossovers undercount apparent distance. The archetype tests gene order and distance recovery from a paraphrased progeny table.

## Required Prior Knowledge

- Parental vs recombinant class identification in a test cross.
- Map distance = 100 × (recombinants / total) up to ~50 cM saturation.
- Three-point cross: parental classes are most common, double-crossover classes least common.
- Gene order from comparing parental to double-crossover classes.
- Interference and coefficient of coincidence.

## Typical Prompt Setup

- A test cross is described; offspring counts across eight classes are given.
- The question asks gene order, pairwise distances, or interference.
- A Roman variant claims linked vs unlinked relationships under stated frequencies.

## Correct-Answer Logic

1. Identify parental classes (highest counts) and double-crossover classes (lowest counts).
2. The locus that switches between parental and double-crossover classes is the middle locus.
3. Compute pairwise recombinant frequency, including double crossovers in both single-crossover counts.
4. Compute interference as 1 − (observed double crossovers / expected under independence).

## Distractor Families

- Treating recombinant frequency above 50% as informative linkage.
- Mismatching parental and double-crossover classes when counts are close.
- Forgetting to include double crossovers in single-crossover sums.
- Picking independent assortment when chi-square clearly rejects the 1:1:1:1 pattern.
- Confusing map units (cM) with physical distance.

## Difficulty Knobs

- Provide unbalanced counts where double-crossover classes are small but non-zero.
- Add a third locus and ask interference rather than pairwise distance.
- Use a Roman item to test gene-order claims.
- Pair with a chi-square test over a 1:1:1:1 expectation.

## Safe Original Variants

- Three-point cross with a paraphrased progeny table; ask gene order.
- Two-point cross at the saturation limit; ask whether the observed value reflects true distance.
- Roman item over four claims about coefficient of coincidence.

## Calibration Anchors

| Question | Year | Stage | Notes |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Source Anchors

- campbell: pending
- alberts: pending
- vanders: pending
- raven: pending
