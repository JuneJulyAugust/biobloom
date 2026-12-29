# January 2027 BioBloom originals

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

## December 29 update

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

## Research connections

A structure model can place two charged groups next to each other. What evidence would show that their interaction stabilizes the protein? In A1 the decisive observation is how a pair of changes affects measured stability compared with either change alone. In B16 a student must read several side chains on the same face of a helix. The available 2026 paper also asks students to reason about membrane helices in Q31 and Q37. These tasks reward distinguishing a geometric prediction from a functional measurement. A recent example of the first kind of evidence is [AlphaFold 3’s prediction of molecular interactions](https://www.nature.com/articles/s41586-024-07487-w).

The [15 research examples](../../web/src/content/mocks/research-connections.ts) each change the interpretation of one observation. The practice data are original. No source here identifies what motivated the exam authors.

| Example | Decision to practice | Research context |
| --- | --- | --- |
| B42, K2, M16 | Distinguish transcript abundance, decay, translation and protein degradation. | [The 2024 Nobel Prize in Physiology or Medicine](https://data.nobelprize.org/resource/nobelprize/Physiology_or_Medicine/2024) recognized earlier discoveries about microRNA. |
| C40, H13 | Separate the effects of temperature, water supply and time of day on gas exchange. | A [2024 plant study](https://www.nature.com/articles/s41477-024-01859-w) examines competing signals for stomatal opening and closure. |
| F20 | A binding curve supports a conclusion about oxygen affinity. Demonstrating a change in sickling needs a different measurement. | The [FDA’s 2023 announcement](https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease) describes increased fetal hemoglobin and reduced sickling. |
| G44 | Separate the loss of immune restraint from the later metabolic effects of low insulin. Compare the signs in 2026 Q48. | The [2025 Nobel Prize in Physiology or Medicine](https://www.nobelprize.org/uploads/2025/10/press-medicineprize2025.pdf#page=1) recognized discoveries in peripheral immune tolerance. |
| N5 | To find the fraction of R-positive cells also expressing S, count cells with both markers and divide by all R-positive cells. | A [2025 single-cell and spatial atlas](https://www.nature.com/articles/s41590-025-02267-8) illustrates the difference between a tissue and an individual cell. |

## Five review passes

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
