# Solving Protocols

Repeatable procedures for solving USABO Open Exam items, drawn from `raw/markdown/analysis/open_exam_analysis_claude.md` §6 and `raw/markdown/analysis/open_exam_analysis_gemini.md` §5. None of the procedures depend on memorizing a specific answer key.

These are calibration anchors for practice generation and student-facing remediation, not skill demands the wiki invents on its own.

## Time-Management Protocol

50 questions in 50 minutes. Reading speed is paramount. The 1-minute rule applies even when stem length collapses (2003-2007, 2023-2024); it is sharper still during the 2014-2018 / 2020-2021 cluster.

| Pass | Budget | Target |
| --- | --- | --- |
| 1 | ~25 min | Answer every item resolvable in ≤30 seconds. Mark the rest. Do not skip multi-select items just because they look long; the easy ones often hide in long-stem items. |
| 2 | ~18 min | Return to marked items. Spend up to 90 seconds each. If still uncertain, eliminate to two and commit. |
| 3 | ~5 min | Sweep NOT/EXCEPT/FALSE items for negation flips. Typically recovers 1-3 points. |
| Last 2 min | — | Ensure every item has *some* answer; blank answers cost more than guesses under standard scoring. |

For long experimental questions, glance at the answer choices before reading the prompt. This primes attention for specific variables (if all options are enzymes, look for the metabolic pathway in the text).

## Recall Items

1. **Predict before scanning.** Cover the options. State your answer in one phrase. Only then read the choices and select the closest match. This single habit kills 60-70% of `vocab_swap` and `synonym_for_right_answer` errors.
2. **Anchor the system, then the fact.** "Schwann vs oligodendrocyte" is decided by which nervous system (PNS vs CNS), not by which word feels familiar. The system anchor wins almost every time.
3. **Eliminate by impossibility, not plausibility.** Two options that contradict each other are usually a forced choice — one must be wrong. Resolve that pair first.

## Mechanism Items

1. **Draw the directed graph.** Cause → intermediate → effect. Two-arrow chains are usually enough. Walk forward (forward problem) or invert (inverse: "what would happen if X were blocked").
2. **State the invariant.** Charge balance. Mass balance. Stoichiometry. Conservation of probability. The right answer never violates the invariant.
3. **Convert "if-then" into a controlled experiment in your head.** "If aquaporins are deleted, water reabsorption falls" is the same as "ADH cannot rescue water uptake without aquaporins."
4. **Watch for the half-mechanism trap.** Each option has two clauses. Both must be true. If one is true and one is false, the option is false.

## Data And Experiment Items

1. **Read the figure caption first, axes second, data third.** USABO figures often hide the variable of interest in the caption.
2. **Identify control vs treatment before drawing any conclusion.** A "mutant phenotype" claim cannot be evaluated without the wild-type baseline.
3. **State the null.** "What would the data look like if the proposed mechanism were wrong?" If you cannot answer this in one sentence, you have not understood the experiment.
4. **Use the sign of the effect, not its size.** Multi-step calculations are usually decided by direction (greater / less / no change), not by precise numerics. If you can rule out four options by sign, the fifth is the answer.
5. **For NOT-CONSISTENT-WITH stems** (very common 2014+): each correct mechanism would predict the data; the answer is the one that would predict something different. Force yourself to articulate the predicted observation under each option.

## Roman-Numeral Items

1. Evaluate the easiest or most obvious Roman numeral first. If statement II is definitively false, immediately cross out any answer choices containing II.
2. Aim to test at most three statements; the answer often falls out from two definitive judgments.
3. Treat ambiguous statements as suspect; the keyed answer rarely depends on a single tenuous claim.

## Genetics Items

1. **Hardy-Weinberg.** Compute q from q², then p = 1 − q, then 2pq for carriers. Recompute even when the answer "feels" obvious.
2. **Pedigree.** Two unaffected parents with an affected child ⇒ recessive. An affected daughter from an unaffected father ⇒ not X-linked recessive. Run those two checks before anything else. Test for X-linked recessive and autosomal recessive first.
3. **Linkage / mapping.** Identify the parental classes (largest counts) and the double-recombinant classes (smallest counts). The middle gene is the one whose allele is flipped between parental and double-recombinant. Compute distances as percent recombinants.
4. **Conditional carrier probability.** "Sibling is affected, what is *your* carrier probability?" The unaffected siblings' prior is 2/3 carrier × 1/2 transmission, not 1/2.
5. **Polygenic / additive trait.** Identify number of loci n from the F2 extreme frequency ((1/4)^n per extreme). Use binomial for intermediate classes.

## Evolution Items

1. **Selection sign.** Stabilizing reduces variance; directional shifts the mean; disruptive raises variance. Match the verbal description to the change in the distribution.
2. **Speciation mode** is decided by the geometry of the gene-flow barrier, not by the trait under selection.
3. **Phylogeny reading.** Tree topology is invariant under rotation around any node. Two trees that differ only in rotation are the *same* tree; trees that differ in nesting order are different.
4. **dN/dS / ω.** ω > 1 ⇒ positive selection (host-immune escape, antigenic drift). ω ≈ 1 ⇒ neutral / pseudogene. ω < 1 ⇒ purifying / housekeeping.

## Ecology Items

1. **Trophic efficiency** is a chain of multiplicative ratios. Sequence: ingested → assimilated → produced. Multiply the efficiencies; do not add.
2. **Population growth.** dN/dt = 0 in HW equilibrium also corresponds to "no allele-frequency change," not "no individuals dying." Watch for the conceptual conflation.
3. **Biogeochemical cycles.** Fluxes vs pools. Most cycle questions test which step is rate-limiting or which step injects vs removes the element from the biotic compartment.
4. **Biodiversity metrics.** Richness counts species; evenness penalizes dominance; Simpson and Shannon are different transforms of the same intuition.

## Behavior Items

1. **Proximate vs ultimate.** Proximate = mechanistic cause (hormones, neural pathway). Ultimate = evolutionary fitness consequence. Many behavior items hinge on which class the question asks for.
2. **Innate vs learned.** Habituation, classical conditioning, operant, imprinting, cognition are listed in roughly increasing complexity. If multiple options fit, choose the *least complex* learning that explains the data (parsimony).
3. **Sexual selection.** Female choice favors costly signals (handicap principle). Mate copying and territorial display are common distractor families.

## Skill Inventory

From Claude's §5, in rough order of leverage:

1. Compact mental models of ~25 core mechanisms (action potential, Na/K ATPase, oxidative phosphorylation, Calvin cycle, glycolysis ↔ gluconeogenesis switch, hormonal cascades HPA / HPT / HPG, kidney nephron, immune cell hierarchy, protein synthesis & QC, signal transduction families).
2. Probability fluency — Mendelian, conditional probability, two-locus recombination, chi-square intuition.
3. Quantitative literacy — pH/pKa, log scales, half-life, dilution, ratio reasoning, simple stoichiometry, percent yield, energy-transfer products in ecology.
4. Pathway directionality — every cascade question is testable as a directed graph; the first move is to draw it. See [pathway-directionality-inverse](../archetypes/pathway-directionality-inverse.md).
5. Genome-to-phenotype reasoning — synonymous vs nonsynonymous, frameshift, missense, nonsense, regulatory vs coding, dominant-negative vs loss-of-function.
6. Experimental literacy — controls (positive, negative, vehicle, time-zero), what a mutant phenotype rules in vs out, how Western/Northern/Southern/microarray/CRISPR experiments map to specific kinds of evidence.
7. Visual decoding — pedigree, cladogram, gel, plasmid map, anatomy cross-section, biochemical pathway diagram, kinetics curve.
8. Format discipline — disciplined elimination on Roman numerals; explicit handling of NOT/EXCEPT; awareness that "select all that apply" reverses partial credit logic.
9. Time triage — recognize within ≤15 seconds whether a question is a 30-second recall or a 2-minute integration item, and commit accordingly.

Skills 4-6 separate the ~80th-percentile score from the ~95th-percentile score; skill 1 is the floor.

## Source Reading

In order of leverage:

1. *Campbell Biology* — baseline coverage of every pillar.
2. *Molecular Biology of the Cell* (Alberts) — advanced cell/molecular content used in 2014-2024 method-choice items.
3. *Vander's Human Physiology* — depth for cardiovascular/renal/endocrine/neurophysiology items in Recent.
4. *Raven Biology of Plants* — depth for plant transport, hormones, and reproductive cycles.

Campbell alone is insufficient for the modern Open Exam; advanced texts cover the vocabulary the keyword taxonomy currently lags on.
