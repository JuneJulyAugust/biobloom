# Student Role Use Cases

Status: Product contract for the local BioBloom student experience.

The student role is optimized for Cindy preparing for USABO. The app should keep
her attention on one question at a time while still making chapter and question
navigation fast.

## Student Identity

- The local pilot student is Cindy.
- The local user id is `student-demo`.
- Local development uses a mock sign-in adapter. Cindy can sign in with `cindy`
  or `cindy.cute.xu@gmail.com`.

## Core Invariants

- A question submission creates an attempt record; it does not overwrite history.
- The latest attempt controls the visible submitted state for a question.
- A question is in the wrong-question queue only when its latest attempt is wrong.
- A question allows two initial tries before it is held for wrong-question review.
- Wrong-question review unlocks only after every question in the chapter has at
  least one submitted attempt.
- Wrong-question review allows two more tries.
- Full answer-bearing analysis appears only after a correct answer or after four
  wrong tries total.
- Trying again starts a new attempt and preserves earlier attempts.
- Markdown content must render as study content, not as raw source syntax, except
  where raw notation is the meaningful biology/math text.
- The student interface should work from PostgreSQL, not only fixture data.

## Use Cases

### 1. Start a Study Session

1. Cindy opens the app.
2. Cindy signs in with her local alias or email.
3. The app opens Cindy's student workspace.
4. Cindy sees chapter controls, question controls, and the first question.

Acceptance criteria:

- Study content is not visible before sign-in.
- The active workspace is Cindy's student workspace.
- The header shows Cindy is signed in.
- Signing in clears any stale `chapter` and `question` query parameters from a
  previous session.
- The first loaded chapter shows authored and USABO question counts.
- The question card is visible without scrolling past unrelated chapter cards.

### 2. Choose a Chapter

1. Cindy opens the chapter selector.
2. Cindy selects Chapter 15.
3. The question list changes to Chapter 15 questions.
4. The active question resets to the first Chapter 15 question.

Acceptance criteria:

- Chapter 15 title appears in the selector.
- Question count matches the imported Chapter 15 count.
- The first Chapter 15 question is active.

### 3. Navigate Questions

1. Cindy moves to the next question.
2. Cindy moves back to the previous question.
3. Cindy switches to another ten-question range and picks a later question by
   number.

Acceptance criteria:

- Previous and Next update the question counter.
- The range chips update which question numbers are visible.
- The number grid can select authored and USABO questions without horizontal
  scrolling.

### 4. Reveal Hints Before Submitting

1. Cindy clicks Show hint.
2. The first hint appears.
3. If more hints exist, Cindy can reveal another hint.

Acceptance criteria:

- Hints appear before answer submission.
- Revealed hints do not submit or grade the question.
- Hints reset when Cindy moves to a different question.

### 5. Submit a Single-Answer Question

1. Cindy selects one answer.
2. Cindy submits.
3. The app stores the attempt in PostgreSQL.
4. The app shows correctness and the analysis allowed by the attempt state.

Acceptance criteria:

- Submit is disabled until at least one answer is selected.
- The selected answer is locked after submission.
- A latest attempt exists in the database.
- Reloading the page keeps the question submitted.
- Correct answers reveal the correct answer and full analysis.
- Wrong answers before the fourth wrong try show guided analysis without the
  correct answer.

### 6. Try Again and Review Wrong Questions

1. Cindy submits a wrong answer.
2. Cindy can try once more during initial practice.
3. If the second initial try is still wrong, the question is held for review.
4. After all chapter questions have been submitted, Cindy opens wrong-question
   review from the chapter summary.
5. Cindy gets two more tries on the wrong question.

Acceptance criteria:

- Trying again does not delete the earlier attempt.
- The latest attempt replaces the visible submitted state.
- If the latest attempt is correct, the question leaves the wrong-question queue.
- If the fourth total attempt is still wrong, the app reveals the full analysis
  and keeps the question in review history.

### 7. Submit a Multi-Answer Question

1. Cindy opens a multi-answer question.
2. Cindy selects multiple choices.
3. Cindy submits.

Acceptance criteria:

- Multi-answer questions use checkboxes.
- Correctness compares selected choices as a set.
- The database stores all selected choice ids.

### 8. Review a Previously Submitted Question

1. Cindy submits a question.
2. Cindy refreshes the app.
3. Cindy returns to the same chapter and question from the URL.

Acceptance criteria:

- The active chapter and question survive browser refresh through URL parameters.
- The latest submitted choices are selected.
- Inputs are disabled.
- Analysis is visible without submitting again.
- Signing out and signing back in resets the route to `/` instead of reusing the
  previous study query parameters.

### 9. Study Questions With Tables

1. Cindy opens a question whose prompt contains a data table.
2. Cindy reads the prompt.

Acceptance criteria:

- The table renders as an HTML table.
- Table rows are not misinterpreted as answer choices.
- The real answer choices remain A/B/C/D/E.

### 10. Study Questions With Figures

1. Cindy opens a question whose answer choices contain figures.
2. Cindy inspects the figures.

Acceptance criteria:

- Figures render as images.
- Figure URLs are served by authenticated app routes.
- The visible answer choice still has a usable label.

### 11. Study Math-Ready Markdown

1. Cindy opens content containing inline or block math.
2. Cindy reads the notation.

Acceptance criteria:

- Inline and block math render through the Markdown renderer.
- Math rendering does not break plain biology text or table rendering.

### 12. Empty Content State

1. The local database has been cleared.
2. Cindy opens the app.

Acceptance criteria:

- The app shows a clear empty-content state.
- The app does not crash when no chapters are loaded.
- The screen tells the developer how to re-import content.

## End-to-End Test Matrix

Each E2E test should reset and re-import the local PostgreSQL database unless it
is explicitly testing persistence across reloads.

| Use case | Test type |
| --- | --- |
| Start a study session | Browser E2E |
| Choose a chapter | Browser E2E |
| Navigate questions | Browser E2E |
| Reveal hints | Browser E2E |
| Submit single-answer question | Browser E2E plus database assertion |
| Try again and wrong-question review | Browser E2E plus database assertion |
| Submit multi-answer question | Browser E2E plus database assertion |
| Review submitted question | Browser E2E reload assertion |
| Tables render correctly | Browser E2E |
| Figures render correctly | Browser E2E plus asset HTTP assertion |
| Math-ready Markdown | Component test now; E2E when source content includes math |
| Empty content state | Browser E2E |
