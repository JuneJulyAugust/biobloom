# Mendelian And Conditional Probability

| Field | Value |
| --- | --- |
| Slug | `mendelian_conditional_probability` |
| Primary subtopic | `mendelian_genetics_probability` |
| Secondary subtopic | `pedigrees_inheritance_modes` |
| Typical reasoning tags | `quantitative_calculation`, `roman_statements` |

## Abstract Mechanism

Compute the probability of a stated genotype, phenotype, or future offspring outcome, conditional on observations already given (parent phenotype, sibling phenotype, partner ancestry). The archetype tests Bayesian updating over Mendelian rules, not raw cross arithmetic.

## Required Prior Knowledge

- Punnett-square ratios for monohybrid, dihybrid, and trihybrid crosses.
- Rule of multiplication for independent events; rule of addition for mutually exclusive events.
- Conditional probability: P(A | B) = P(A and B) / P(B).
- Independence assumptions and when linkage breaks them.
- Bayesian updates of carrier status from observed unaffected siblings.

## Typical Prompt Setup

- Two parents have known or inferred genotypes; one or more offspring are observed.
- The question asks the probability that the next child has a stated genotype or phenotype.
- A Roman variant lists several probability claims under different conditioning sets.

## Correct-Answer Logic

1. Enumerate the prior parental-genotype distribution (often three values: AA, Aa, aa).
2. Multiply each prior by the likelihood of the observed offspring under that prior.
3. Normalize to get the posterior parental distribution.
4. Compute the desired offspring probability as a weighted sum over the posterior.

## Distractor Families

- Computing prior probability without conditioning on observed siblings.
- Treating P(A and B) as P(A | B).
- Forgetting that healthy children update parental carrier probability.
- Multiplying probabilities from non-independent events.
- Using a 3:1 ratio when the parental genotypes are not both heterozygous.

## Difficulty Knobs

- Increase the number of observed unaffected siblings before the question.
- Add a partner whose genotype distribution must itself be inferred.
- Combine with an independent locus and ask joint risk.
- Embed in a Roman item where only one conditioning set is correctly handled.

## Safe Original Variants

- A couple with two unaffected children for an autosomal recessive disease; compute updated next-child risk.
- Two unlinked loci, one with known parental genotypes, one inferred from a sibling; ask joint risk.
- Roman item where each statement uses a different (and possibly wrong) conditioning set.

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

- [hardy-weinberg-carrier-frequency](hardy-weinberg-carrier-frequency.md)
- [pedigree-inheritance-mode](pedigree-inheritance-mode.md)
