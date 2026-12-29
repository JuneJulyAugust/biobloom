# January 2027 BioBloom originals

## Current practice papers

In G50, pale snails survive more often in each habitat. Across habitats, only 36 of 100 pale snails survive compared with 74 of 100 dark snails. The chart shows rates. The stem supplies the group sizes. A student who chooses C sees why averaging the two percentages gives a tiny group the same weight as a large one. The optional follow-up changes the group sizes. It asks whether the overall comparison would still reverse.

[The practice profiles](../../web/src/content/mocks/practice-profiles.ts) divide 15 papers into seven grouped papers and eight mixed papers. Each row below describes one 50-question paper, with one primary subject per item. Grouping and subject assignments are training choices. Some real questions span subjects.

| Practice model | Forms | Cell | Plant | Animal | Genetics and evolution | Behavior | Ecology | Systematics | Illustrated | Negative instructions |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2025 grouped | A, D, F, H, J, L, N | 10 | 8 | 12 | 10 | 3 | 5 | 2 | 4–6 | 6 |
| 2026 mixed | B, C, E, G, I, K, M, O | 15 | 6 | 10 | 11 | 2 | 3 | 3 | 16 | 5 |

The 2025 model uses the subject counts of the earlier grouped practice form. The [2026 scan](../../raw/usabo-open-exam/markdown/2026/2026_OpenExam.md) supplies 49 questions. The extra animal physiology question fills the remaining practice slot. The classification below makes the estimate reproducible.

| Primary subject | 2026 question numbers | Count |
| --- | --- | ---: |
| Cell biology | 10, 12, 14, 17, 20, 24, 25, 29, 31, 32, 34, 36, 37, 41, 42 | 15 |
| Plant physiology | 1, 21, 28, 30, 39, 46 | 6 |
| Animal physiology | 6, 8, 13, 16, 26, 40, 44, 47, 48 | 9 |
| Genetics and evolution | 2, 3, 5, 7, 9, 11, 18, 22, 23, 38, 43 | 11 |
| Behavior | 4, 45 | 2 |
| Ecology | 15, 19, 27 | 3 |
| Systematics | 33, 35, 49 | 3 |

### What to prepare for in 2027

I would prioritize three kinds of decisions. These are predictions about useful practice, with no claim about a future key or a particular paper. The [2025 classroom edition](../../web/src/lib/study/class-order.ts) uses different numbers from the older bank.

| Possible test of reasoning | Examples from the Open | First check |
| --- | --- | --- |
| A membrane substitution must fit both a position and a chemical environment | 2025 Q3 and 2026 Q31, Q37 | Locate the residue on the helix before comparing charge and size. |
| A downstream response survives an upstream defect | 2025 Q9, Q28 and 2026 Q10 | Trace the ordinary route. Identify which steps the second condition bypasses. |
| Selecting a subgroup changes a probability | 2025 Q34 and 2026 Q18, Q22, Q23 | List the possible offspring. Apply the selection rule before totaling the denominator. |

The biggest uncertainty is how much weight to put on figures. The classroom materials contain 8, 7, 5 and 16 illustrated questions in successive years from 2023 through 2026. One high year gives a reason to practice both formats. It does not establish a rising trend.

### Five additional passes on the originals

AI reviewers used different teaching and learner perspectives. Mechanical checks covered the complete assembled forms. Close reading focused on changed questions, exception wording, data interpretation, calculations and plausible alternative answers. The passes do not establish real-world difficulty or guarantee a unique biological interpretation for every item.

| Pass | Scope | Evidence of the change |
| --- | --- | --- |
| 1. Subject coverage | Biology faculty, exam writer and teacher perspectives | Replaced 70 items to change the distribution. Each replacement includes a concept, a worked solution, four distractor explanations and a follow-up. |
| 2. Scientific precision | A second reader checked the new material | Clarified 23 new prompts and checked that charts supplied the values needed to reason from the evidence. |
| 3. Teaching clarity | Tutor, teacher and student perspectives | Reworked the other 680 solutions. The review puts the selected distractor and the condition it fails next to the solution. |
| 4. Exam design | Compared stems and follow-ups for near repeats | Reframed 30 items to test exceptions. A31 now distinguishes 20 of 400 offspring from 20 of 200 retained plants. Converted 21 existing data questions to charts. |
| 5. Independent checks | Three reviewers screened 250 items each and read the negative instructions | H31 controls for competing cues. O12 distinguishes a large fall from a one-unit drop. O36 removes an ambiguous alternative. |

### New questions in all 15 papers

Relative to `d0be3019`, each paper replaces ten questions. Five use a new data table. The other five use new problems without tables. The [150 replacements](../../web/src/content/mocks/practice-profiles.ts) include new choices, worked solutions, four explanations of incorrect answers and one follow-up each. The correct letter at each position stays fixed. The answer text and feedback travel together when inserted at that position.

| Item | Previous task | New task | Evidence needed |
| --- | --- | --- | --- |
| A05 | Predict cell volume from solute permeability | Explain when two cells adhere | Compare all three cadherin pairings with and without calcium. |
| I11 | Identify the product of a thyroid follicle | Infer what a cytotoxic T cell recognizes | Killing reaches 84% with peptide P on X and stays near 2–3% if either component changes. |
| M23 | Identify the reaction releasing carbon dioxide | Measure flow through a metabolic intermediate | Pool C falls by 35 units while receiving 40. Its total output equals the 75 units gained by sugar. |
| O50 | Identify metal-binding amino acids | Order nine residues using two sets of fragments | The terminal TV in one digest overlaps YKTV in the other, placing SFYK immediately before TV. |

Of the 750 assembled prompts, 283 do not appear anywhere in the bank at `12b7e078`. This comparison ignores changes in question order. This count includes chart conversions and wording changes. All 750 worked solutions differ. The current bank contains 104 existing images, 64 labeled charts and 134 Markdown tables. The illustrated column above counts questions with images or charts. Tables are counted separately. Negative instructions include NOT, EXCEPT, INCORRECT and FALSE. [The tests](../../web/src/__tests__/mock-plan.test.ts) check the assembled papers, data table shapes, keys and the mapping of distractors to explanations. The [submission test](../../web/src/__tests__/open-mock.test.tsx) checks that the M30 table remains visible and the selected distractor is explained only after submission.

### Five passes on the 150 replacements

M31 asks how much more a fungus changes phosphate uptake with coarse mesh than with fine mesh. In `e03319ef` both controls read 5 counts/min. A student could ignore them and get the right answer. Now the controls read 8 and 5. Subtracting the final readings gives 79 counts/min, which includes the preexisting difference of 3. Subtracting each control first gives an extra effect of 76 counts/min. A student choosing 79 sees exactly where those extra 3 came from.

| Pass | Check | Example of a change |
| --- | --- | --- |
| 1. Biological model | Can the proposed mechanism explain the observations? | [K32](../../web/src/content/mocks/investigations-il.ts) changes the contacts beneath a root epidermal cell as the tissue develops. It no longer implies that a plant cell migrates through its neighbors. |
| 2. Assessment design | Can a shortcut lead to the key? | [L10](../../web/src/content/mocks/investigations-il.ts) uses UUC. Reading its complementary triplet from the wrong end now changes the answer. The solution checks both direction and amino acid identity. |
| 3. Timed reading | Does the prompt give away the reasoning? | [M46](../../web/src/content/mocks/investigations-mo.ts) presents ordered spores. The explanation after submission shows why a crossover involves two of four chromatids and why 30% of groups gives 15 map units. |
| 4. Teaching | Does the review identify the decisive comparison? | [I11](../../web/src/content/mocks/investigations-il.ts) compares 84% killing with 3% after changing the MHC variant and 2% after changing the peptide. The follow-up gives a second clone that tolerates the MHC change. |
| 5. Independent solving | Do the keys and explanations still match after assembly? | [E37](../../web/src/content/mocks/investigations-eh.ts) and [N47](../../web/src/content/mocks/investigations-mo.ts) had correct follow-up keys, but their explanations pointed to the wrong position. The explanations now identify the counts or treatment directly. |

Three independent AI readers each solved 50 assembled questions and their follow-ups before seeing the keys. Their recorded choices agreed with all 150 main keys and 150 follow-up keys. This checks consistency. It cannot measure student difficulty or rule out a shared misconception.

Compared with `e03319ef`, 145 prompts and 92 sets of choices changed, with at least one change in each of the 150 questions. All 150 reviews changed, including 128 worked solutions, 252 individual distractor explanations and 122 follow-ups. The 75 data tables remain. The other 600 assembled questions, the keyed letters and the subject assignments stayed the same.

[The assembled paper test](../../web/src/__tests__/mock-plan.test.ts) checks all 600 incorrect choices against the intended feedback. In a separate local browser run at 360 pixels wide, each new question received one incorrect response. After submission, the displayed first step, solution, selected distractor explanation and follow-up matched the assembled content. E37 and N47 also received a wrong follow-up response to check the displayed answer and explanation.

### Review and earlier attempts

The [review page](../../web/src/components/open-result-review.tsx) always shows the submitted answer and solution together. A single optional, unscored follow-up can test the same idea under a different condition. The original question stays read-only. Got it and Ask in class update review progress. The separately scheduled December retest is its own paper.

[Earlier attempts](../../web/src/content/mocks/previous-originals.ts) retain their timed prompts, option order and grading key. For example, a previous O12 answer still refers to the old option. Its explanation now clarifies that both readings fall. A comparison against the original 750 records found no differences in identifiers, formats, timed prompts, ordered options or keys for that edition.

## Historical notes through version 1.10.0

The following counts describe earlier drafts and the previous release. Use the first table above for new attempts.

The [2025 Open](../../raw/usabo-open-exam/markdown/2025/2025_OpenExam.md) has figures in 4 of 50 questions. The [available 2026 Open](../../raw/usabo-open-exam/markdown/2026/2026_OpenExam.md) has figures in 16 of 49. For example, 2025 question 30 asks the reader to trace parallel vessels, while 2026 questions 16, 24 and 37 require reading a muscle image, a metabolic pathway and a helical wheel. Two papers give us useful models for practice. They cannot predict next year’s proportions.

| Paper | Questions | Questions with a figure | Questions with a Markdown table |
| --- | ---: | ---: | ---: |
| 2025 Open | 50 | 4 | 2 |
| 2026 Open, available scan | 49 | 16 | 1 |
| [A](../../web/src/content/mocks/form-a.ts) | 50 | 4 | 2 |
| [B](../../web/src/content/mocks/form-b.ts) | 50 | 16 | 5 |
| [C](../../web/src/content/mocks/form-c.ts) | 50 | 12 | 8 |

Each count includes a question once if its prompt contains the corresponding Markdown image or table, regardless of scoring eligibility. The supplied 2026 scan ends at question 49. The figures include diagrams, photographs and graphs.

Form A follows the 2025 section order. All three forms use its counts of 10 cell biology, 8 plant physiology, 12 animal physiology, 10 genetics and evolution, 3 behavior, 5 ecology and 2 systematics questions. B and C mix the subjects so the previous question gives less of a hint about the next one.

The 2026 Open moves to January 3. The three original forms above now run on January 17, 10 and 24 respectively. The following paragraph describes an earlier draft of C. The new form D is independent of that draft.

Two questions from that fourth form replace overlapping topics in C. Question 7 asks why an epithelial cell responds to interferon. Its follow-up asks how a natural killer cell can be both a lymphocyte and an innate effector. Question 47 asks which carriers gain electrons along part of the citric acid cycle. Its follow-up moves the starting point to fumarate, so the student must decide which reaction was left out.

### December 29 update

In the classroom editions used by the app, 2025 Q20 asks for the exception among ectoderm derivatives. The 2023 Semifinal Q26 asks for a mesoderm derivative. A student can use the same tissue map for both, but the direction of the question changes.

| Classroom Open | Questions | With an image in prompt or options | Earlier semifinal items compared per question |
| --- | ---: | ---: | ---: |
| 2023 | 50 | 8 | 366 |
| 2024 | 50 | 7 | 495 |
| 2025 | 50 | 5 | 626 |
| 2026 | 49 | 16 | 725 |

The 2025 classroom edition differs from the earlier timed paper in the first table. Using [the mock catalog](../../web/src/lib/study/mock-plan.ts), compare each Open item with each available semifinal item from 2020 up to the preceding year. Strip Markdown image references, lowercase and keep runs of English letters and digits in order. None of the 109,875 pairs matched on both stem and ordered options. This cannot detect all paraphrases, reordered alternatives or visual matches. It does not establish how the organizers sourced the questions.

There are close parallels. In the 2022 Semifinal Q54 and 2023 Open Q48, a second capture samples an unknown population. In the 2022 Semifinal Q103 and 2026 Open Q3, snapdragon phenotypes identify genotypes under incomplete dominance. In each pair, identify what was measured and what the question asks for before choosing an equation.

[Forms D through O](../../web/src/content/mocks/fresh-forms.ts) alternate grouped and mixed subjects. Each samples all seven subjects. D through K contain 10 cell, 7 plant, 13 animal, 4 behavior, 9 genetics and evolution, 5 ecology and 2 systematics items. L through O shift one plant and one behavior slot to genetics and systematics. Each uses six diagrams plus quantitative or experimental scenarios. The new forms give less figure practice than the 2026 scan. B and C remain the most figure-intensive originals. The [calendar](../../web/src/lib/study/mock-schedule.ts) places four mocks per week in the last two weeks of January.

### Research connections

A structure model can place two charged groups next to each other. What evidence would show that their interaction stabilizes the protein? In A1 the decisive observation is how a pair of changes affects measured stability compared with either change alone. In B16 a student must read several side chains on the same face of a helix. The available 2026 paper also asks students to reason about membrane helices in Q31 and Q37. These tasks reward distinguishing a geometric prediction from a functional measurement. A recent example of the first kind of evidence is [AlphaFold 3’s prediction of molecular interactions](https://www.nature.com/articles/s41586-024-07487-w).

The [15 research examples](../../web/src/content/mocks/research-connections.ts) each change the interpretation of one observation. The practice data are original. No source here identifies what motivated the exam authors.

| Example | Decision to practice | Research context |
| --- | --- | --- |
| B42, K2, M16 | Distinguish transcript abundance, decay, translation and protein degradation. | [The 2024 Nobel Prize in Physiology or Medicine](https://data.nobelprize.org/resource/nobelprize/Physiology_or_Medicine/2024) recognized earlier discoveries about microRNA. |
| C40, H13 | Separate the effects of temperature, water supply and time of day on gas exchange. | A [2024 plant study](https://www.nature.com/articles/s41477-024-01859-w) examines competing signals for stomatal opening and closure. |
| F20 | A binding curve supports a conclusion about oxygen affinity. Demonstrating a change in sickling needs a different measurement. | The [FDA’s 2023 announcement](https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease) describes increased fetal hemoglobin and reduced sickling. |
| G44 | Separate the loss of immune restraint from the later metabolic effects of low insulin. Compare the signs in 2026 Q48. | The [2025 Nobel Prize in Physiology or Medicine](https://www.nobelprize.org/uploads/2025/10/press-medicineprize2025.pdf#page=1) recognized discoveries in peripheral immune tolerance. |
| N5 | To find the fraction of R-positive cells also expressing S, count cells with both markers and divide by all R-positive cells. | A [2025 single-cell and spatial atlas](https://www.nature.com/articles/s41590-025-02267-8) illustrates the difference between a tissue and an individual cell. |

### Earlier five review passes

The reviewers were software agents using different perspectives. Checks ran over the full banks, with close reading of selected cases. They did not independently derive a new answer key for every paper. The [review test](../../web/src/__tests__/open-review.test.ts) exercises each option in the same order used by the result page. The [paper test](../../web/src/__tests__/mock-plan.test.ts) verifies all 15 forms and the transfer and retry flow.

| Pass | Question asked | Change |
| --- | --- | --- |
| 1. Biology faculty | Are units, compartments, assumptions and the keyed mechanism consistent? | Clarified allele counts, what a receptor can recognize, and which products remain after pathway costs. |
| 2. Advanced Placement teacher | Can the student connect the core rule to the data? Does each form cover all seven subject areas? | Added intermediate steps and worked contrasts. For instance, the 2023 Semifinal review separates gross carbon fixation from net gain. |
| 3. High school reader | Can the student see what to inspect first and follow a figure on a phone? | Added 36 figures across D–O, placed the first reasoning cue by the stem, and rewrote terse checks. |
| 4. Exam writer and college tutor | Does a wrong option meet only one condition? Can the student copy a previous answer into the follow-up? | Compared 280,875 pairs of follow-ups. Reworked 56 in this pass, including reverse calculations. Revised 81 real-exam option explanations. |
| 5. Independent reviewer | Do the final displayed answers and explanations still align after shuffling and retry? | Clarified 16 original reviews, checked quantitative examples and exercised all 7,647 option explanations. The two identical printed options in 2024 Semifinal Q3 remain labeled in the explanation. |

The final catalog has 448 Open, 725 Semifinal and 750 original items. The 47 unscored items include 22 written responses. The retest reuses questions from the appropriate editions and is outside those counts. A comparison with the first release candidate found changes in 140 Open, 83 Semifinal and 372 original records, including 95 distinct original follow-ups, with unchanged IDs and keys. Shared display and navigation changes apply to the full catalog.

The 750 original prompts include 104 images and 65 tables. They have 44 explicitly reversed instructions. The classroom Open papers have six reversed instructions in 2025 and five in 2026. The originals still have fewer reverse prompts per paper. Their mean stem lengths range from 32 to 41 words by form, compared with 34 in 2025 and 53 in 2026. The count removes Markdown image references and counts contiguous letters or digits. These comparisons describe format. They do not measure difficulty.
