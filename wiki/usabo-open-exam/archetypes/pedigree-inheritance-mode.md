# Pedigree Mode-Of-Inheritance Elimination

| Field | Value |
| --- | --- |
| Slug | `pedigree_inheritance_mode` |
| Primary subtopic | `pedigrees_inheritance_modes` |
| Secondary subtopic | `mendelian_genetics_probability` |
| Typical reasoning tags | `data_figure_table`, `roman_statements`, `mechanism_perturbation` |

## Abstract Mechanism

A small family pedigree constrains which inheritance modes are still possible. The student eliminates autosomal/X-linked and dominant/recessive options using observed transmission patterns, then computes a downstream probability if asked.

The skill is logic over a tree, not memorization of mode names.

## Required Prior Knowledge

- Transmission rules for autosomal dominant, autosomal recessive, X-linked dominant, X-linked recessive, Y-linked, and mitochondrial modes.
- Carrier patterns under each recessive mode.
- Penetrance, expressivity, and de novo mutations as alternatives when classical modes fail.
- Bayesian updating on observed unaffected siblings.

## Typical Prompt Setup

- A three-generation paraphrased pedigree is shown.
- The question asks which inheritance modes remain consistent.
- Sometimes a follow-up asks the probability of an affected child given a stated couple.
- Roman items list four mode claims; the answer keeps only the consistent ones.

## Correct-Answer Logic

1. Test autosomal dominant: at least one affected parent for each affected child? If broken, eliminate.
2. Test autosomal recessive: unaffected parents producing affected children allowed? Yes, but watch sex ratio.
3. Test X-linked dominant: affected fathers transmit to all daughters, no sons? If sex distribution broken, eliminate.
4. Test X-linked recessive: affected males through carrier mothers; affected daughters require affected father and carrier mother? If broken, eliminate.
5. If all classical modes fail, consider de novo, imprinting, mitochondrial, or incomplete penetrance.
6. Compute conditional probability if asked, using carrier-status updates from unaffected siblings.

## Distractor Families

- Picking X-linked recessive when affected daughters appear without affected fathers.
- Treating autosomal dominant as requiring two affected parents.
- Forgetting that absence of disease in a generation does not exclude carriers under recessive modes.
- Confusing mitochondrial inheritance with X-linked because both can skip male transmission.
- Picking the most common mode for the disease in real life rather than the mode the pedigree supports.

## Difficulty Knobs

- Add penetrance below 1.0 to break clean elimination.
- Combine elimination with conditional probability over an unaffected sibling.
- Use a four-generation pedigree where one branch hides a key transmission cue.
- Frame as a Roman item that includes a "none of the classical modes" claim.

## Safe Original Variants

- Pedigree where autosomal recessive and X-linked recessive both survive elimination; ask which test would distinguish them.
- Three-generation pedigree with a single de novo case; ask the most parsimonious explanation.
- Roman item over four modes with imprinting included; only mitochondrial is consistent.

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
- [mendelian-conditional-probability](mendelian-conditional-probability.md)
