# Distractor Taxonomy

Source: `raw/markdown/analysis/open_exam_analysis_claude.md` §4.2.

Recognizing the family of trap reduces error rate sharply. Every USABO Open Exam year contains at least three of these families; 2014, 2016, and 2017 use eight or more.

## Why It Matters

Distractor taxonomy is load-bearing for both diagnostic review and practice generation:

- A 30% miss rate on `half_mechanism` distractors is a different deficiency from a 30% miss rate on `scope_wrong` distractors and should drive different remediation.
- Each generated practice item should specify the role of every non-key option so students learn to recognize the family of trap, not the specific phrasing.

## Taxonomy

| Distractor role | Mechanism of the trap | Defense |
| --- | --- | --- |
| `vocab_swap` | Two real terms with adjacent meaning (proto-oncogene vs tumor suppressor; oligodendrocyte vs Schwann cell). | Restate the textbook definition before scanning options. |
| `direction_reversal` | Same chain in reverse order (heart blood flow; hormone cascade I/II/III). | Draw the directed arrow first, then read options. |
| `magnitude_sign_flip` | Same equation, opposite sign or off-by-one log unit. | Solve to one significant figure before looking at choices. |
| `all_of_the_above_bait` | "All of the above" with one mildly wrong sub-statement. | Test each sub-statement against a definite counter-example. |
| `scope_wrong` | True statement, wrong organism, tissue, or phase. | Anchor the *system* before the *fact*. |
| `spurious_causation` | Plausible "because" pairing a real fact with the wrong reason. | Treat the conjunction as two independent claims. |
| `negation_flip` | Converting "X promotes Y" into "X inhibits Y" by single-word change. | Read the verb twice; underline NOT/EXCEPT/FALSE. |
| `unit_dimension_trap` | Wrong unit but right numeric value, or right unit but wrong order of magnitude. | Carry units explicitly through every step. |
| `synonym_for_right_answer` | Disguising the keyed answer in unfamiliar phrasing while a wrong-but-canonical term distracts. | Predict the answer before scanning options. |
| `half_mechanism` | First half of mechanism stated correctly; consequence half is wrong. | Force yourself to read each option to its end. |

## Generation Policy

A reasonable default per single-answer 5-option stem:

1. One `vocab_swap` distractor (closest sibling concept).
2. One `direction_reversal` distractor (correct chain, wrong direction).
3. One `half_mechanism` distractor (right cause, wrong consequence).
4. One `scope_wrong` distractor (right idea, wrong system).

Keyed answer occupies the fifth slot. Holding distractor roles fixed forces the generator to produce items that are educational under elimination — students who eliminate a half-mechanism trap learn the consequence half on review.

## Where The Trap Concentrates

| Reasoning context | Most common distractor families |
| --- | --- |
| Mechanism items | `half_mechanism`, `direction_reversal`, `spurious_causation` |
| Quantitative items | `magnitude_sign_flip`, `unit_dimension_trap` |
| Genetics items | `scope_wrong` (autosomal vs X-linked), `vocab_swap` (epistasis modes) |
| Pathogen / drug items | `vocab_swap` (drug class), `scope_wrong` (target organism) |
| Negation items | `negation_flip` |

## Diagnostic Use

When a student's wrong answer is captured in BioBloom, log the distractor role of the chosen option. Aggregate misses by role across topics; the resulting profile is more diagnostic than a per-topic accuracy score because it reveals the class of error the student is making.

## Calibration Anchors

| Question | Stage | Distractor families present | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |
