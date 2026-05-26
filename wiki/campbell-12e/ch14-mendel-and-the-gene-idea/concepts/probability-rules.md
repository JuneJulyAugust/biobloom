---
id: probability-rules
type: concept
title: Probability Laws in Mendelian Inheritance
chapter: ch14
source_anchors: [book_page 276, book_page 277, book_page 278]
figures: [page_0277_fig_1.png]
usabo_relevance: high
related: [mendel-and-law-of-segregation, law-of-independent-assortment]
learning_objectives:
  - Apply the multiplication rule (AND) and the addition rule (OR) to genetic crosses.
  - Solve a multi-gene cross by treating it as independent monohybrid crosses.
  - Explain why sample size affects how closely results match predicted ratios.
prerequisites: [law-of-independent-assortment]
---

## Core Idea
Mendelian inheritance follows the **rules of probability**. The **multiplication rule**
(AND): the chance of independent events occurring **together** is the **product** of their
probabilities. The **addition rule** (OR): the chance of **mutually exclusive** events is
the **sum**. (ch14, book_page 277)

## Why It Matters
For multi-gene crosses, probability is faster and less error-prone than a giant Punnett
square — the standard USABO problem-solving tool. The "and = multiply, or = add" cue is
the key heuristic. (ch14, book_page 277, book_page 278)

## Structure & Function
Probability basics (ch14, book_page 276): probability ranges 0 (never) to 1 (certain);
events like coin tosses are **independent** — past outcomes do not affect the next.

Multiplication rule — AND (ch14, book_page 277):
- The chance of two independent events both happening = product of their probabilities.
  Two coins both heads = ½ × ½ = ¼. For an Rr × Rr cross, the chance of an **rr** offspring
  = ½ (r from egg) × ½ (r from sperm) = **¼**; likewise **RR** = ¼. (ch14, book_page 277)

Addition rule — OR (ch14, book_page 277):
- The chance of any one of several **mutually exclusive** outcomes = sum of their
  probabilities. A heterozygous **Rr** offspring forms two ways (R-egg+r-sperm OR
  r-egg+R-sperm), each ¼, so P(Rr) = ¼ + ¼ = **½**. (ch14, book_page 277)

Complex crosses (ch14, book_page 277, book_page 278):
- A dihybrid (or larger) cross = **independent monohybrid crosses combined**. For each
  gene, find single-gene probabilities (¼ : ½ : ¼), then **multiply** across genes for a
  specific genotype. Example: P(YYRR) = ¼ × ¼ = **1/16**; P(YyRR) = ½ × ¼ = **1/8**
  (matching the Punnett square). Use the addition rule to total all genotypes that satisfy
  an "at least" condition. (ch14, book_page 278)
- Probability gives likelihoods, not certainty; **larger samples** match predictions more
  closely — why Mendel counted large numbers of offspring. (ch14, book_page 278)

## Must-Know Facts
- Multiplication rule (AND): multiply probabilities of independent events. (ch14, book_page 277)
- Addition rule (OR): add probabilities of mutually exclusive events. (ch14, book_page 277)
- A multi-gene cross = combined independent monohybrid crosses. (ch14, book_page 277)
- Single-gene Aa × Aa probabilities: ¼ AA, ½ Aa, ¼ aa. (ch14, book_page 277)
- Larger sample size → closer fit to predicted ratios. (ch14, book_page 278)

## Common Misconceptions
- Adding when one should multiply (or vice versa) — see [[../misconceptions#multiply-vs-add]].
- The gambler's fallacy: thinking past offspring affect the next child — see
  [[../misconceptions#independent-events-fallacy]].

## Diagnostic Distractors
- "P(rr from Rr × Rr) = ½ + ½ = 1."
- "If three children are unaffected, the fourth is more likely to be affected."
- "A dihybrid cross cannot be solved without a 16-box Punnett square."
- "Probability predicts the exact number of each offspring type."

## Key Figures
- Figure 14.9 Segregation and fertilization as chance events (ch14, book_page 277):
  `figures/page_0277_fig_1.png`.

## Source Anchors
- (ch14, book_page 276) — probability scale; independent events.
- (ch14, book_page 277) — multiplication and addition rules; monohybrid application.
- (ch14, book_page 278) — combining rules for trihybrid "at least" problems; sample size.

## USABO Angles
- Compute the probability of a specific multi-gene genotype/phenotype (Concept Check 14.2). (ch14, book_page 278)
- Find P(at least two recessive traits) using addition of multiplied terms. (ch14, book_page 278)
- Apply independence across successive offspring.

## Related
[[mendel-and-law-of-segregation]] · [[law-of-independent-assortment]] · [[human-mendelian-inheritance]]
