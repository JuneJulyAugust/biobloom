# USABO semifinal review, 2020–2025

All 608 objective answers from 2020 through 2024 match the published keys in the [class materials](https://docs.google.com/document/d/18_5zJEWLf2NPDZbNBxXZY0UDKekpB_oMMRT5OS4Iplc). The keys contain some questionable answers. The 2025 class materials supplied no official key. BioBloom’s 2025 score is provisional.

## Reading a result

In [2022 question 107](../../web/src/content/mocks/semifinal-2022.ts), a parent is homozygous for the dominant allele. Every child inherits it. With 80% penetrance, the probability of expressing the phenotype is 80%. The published answer of 60% would fit two heterozygous parents. The timed score follows the printed key. The [worked solution](../../web/src/content/mocks/review-2022.ts) explains the conflict. The transfer problem changes the parental genotypes so the student can separate inheritance from expression.

| Paper | Objective items | Written items | Objective items scored | Maximum practice points | Distinct illustrations |
| --- | ---: | ---: | ---: | ---: | ---: |
| [2020](../../web/src/content/mocks/semifinal-2020.ts) | 100 | 0 | 100 | 150 | 82 |
| [2021](../../web/src/content/mocks/semifinal-2021.ts) | 124 | 4 | 124 | 200 | 47 |
| [2022](../../web/src/content/mocks/semifinal-2022.ts) | 134 | 4 | 134 | 194 | 38 |
| [2023](../../web/src/content/mocks/semifinal-2023.ts) | 125 | 4 | 125 | 185 | 63 |
| [2024](../../web/src/content/mocks/semifinal-2024.ts) | 125 | 6 | 125 | 185 | 75 |
| [2025](../../web/src/content/mocks/semifinal-2025.ts) | 95 | 4 | 75 | 98 | 33 |

Each row counts the question numbers in the app. Some written items contain multiple parts. All 22 written responses use self-review. Each illustration counts once per paper even when several questions use it.

The 2025 practice-only questions are 8, 22, 25, 34, 36, 49, 54, 57, 61, 75, 77, 78, 80, 81, 83, 87, 88, 89, 92 and 94. Question 36 leaves the search conditions unspecified. Question 92 makes a stronger prediction about mussel survival than the observations support. Excluding these two additional items reduces the maximum from 101 to 98. Existing responses stay in browser storage. Opening an earlier result recalculates the score using the revised set.

## What the checks covered

A second extraction with pypdf identified shared passages and candidate omissions independently of the original PyMuPDF import. The key check read the marked choices in the highlighted 2020 and 2024 papers and the answer lists in the 2021–2023 keys. The [regression tests](../../web/src/__tests__/semifinal-review.test.ts) preserve that independent answer sequence and check shared material across 29 groups covering 78 questions.

| Question | What to look for when opening it directly |
| --- | --- |
| 2020 Q51 | The table introduced in Q50 appears with the yeast experiment. |
| 2021 Q107 | The prompt and first choice are separate. The genotype follows panel B where the prose differs. |
| 2022 Q40 | The adult birds’ bearing is available alongside the common migration setup. |
| 2023 Q69–70 | Both use the same expression table. The statements concern different molecules. |
| 2024 Q111 | The pedigree and genotype probabilities from Q110 accompany the new observation. |
| 2024 Q114–117 | All four show the same food web. The drug scenario belongs to Q116 and the squash scenario to Q117. |
| 2025 Q43 and Q52 | Pages 16 and 20 repeat the giraffe question. Both positions remain, with distinct transfer exercises. |

A local Chromium walkthrough at a width of 390 pixels opened all 725 items in timed and review mode. It decoded all 338 distinct images, completed each transfer and retry or self-review, reloaded each paper and checked that the timed score stayed at zero after an empty submission. This checks rendering, scoring and persistence. It cannot establish that a scientific explanation is correct.

Some source defects remain visible. The 2021 Q70 figure lacks the effector comparison trace. The 2022 Q62 paper refers to a sequence it omits. In 2024 Q3, choices C and E are identical in print. The explanations identify these limits. Recheck the 2025 suggestions against the instructor’s key when it becomes available.

## How practice works

Under **Review → Mock review**, open a finished paper and choose a subject. For a missed, partially correct, blank or flagged item, read the concept cue and try the transfer question. After a correct transfer, retry the original to see the worked solution. A full-credit retry clears the item. For a written or practice-only item, compare the response with the guide, solve the transfer question and select **Mark reviewed**.

The timed answer and the retry are stored separately. The question map keeps the timed color and underlines completed reviews. Progress is local to this browser and student profile.
