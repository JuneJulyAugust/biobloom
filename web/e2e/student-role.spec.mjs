import { expect, test } from '@playwright/test'

import {
  clearDatabase,
  latestAttemptSummary,
  migrateDatabase,
  resetDatabase,
} from './support/local-db.mjs'
import { signInAs } from './support/local-auth.mjs'

test.describe.configure({ mode: 'serial' })

test.beforeAll(() => {
  migrateDatabase()
})

test.beforeEach(() => {
  resetDatabase()
})

test.afterAll(() => {
  resetDatabase()
})

test('student starts a session and chooses a chapter', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')

  await expect(page.getByRole('heading', { name: 'BioBloom' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Chapter dashboard' })).toBeVisible()
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await expect(page.getByRole('row', { name: /Chapter 5.*0 \/ 67 submitted.*Not started/ })).toBeVisible()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await expect(page.getByRole('region', { name: 'Question workspace' })).toBeVisible()
  await expect(page.getByText('Local frontend prototype for chapter-first USABO preparation.')).toHaveCount(0)
  await expect(page.getByText('Question 1 of 67')).toBeVisible()
  await expect(page.getByLabel('Chapter progress')).toContainText('0 / 67')
  await expect(page.getByLabel('Chapter progress')).toContainText('0 wrong')
  await expect(page.getByRole('button', { name: 'Chapter summary' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Authored question 6.*Not submitted/ })).toBeVisible()
  await expect(page.getByLabel('Chapter', { exact: true })).toContainText('Chapter 5')
  await expect(page.getByRole('option', { name: /Chapter 15/ })).toHaveCount(0)
  await expect(page.getByLabel('Jump to question')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '1-10' })).toBeVisible()
  await expect(page.getByRole('button', { name: '11-20' })).toBeVisible()
  await expect(page.getByRole('button', { name: '61-67' })).toBeVisible()
})

test('student navigates questions and reveals hints', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await page.getByRole('button', { name: /Next question/ }).click()
  await expect(page.getByText('Question 2 of 67')).toBeVisible()

  await page.getByRole('button', { name: /Previous question/ }).click()
  await expect(page.getByText('Question 1 of 67')).toBeVisible()

  await page.getByRole('button', { name: /Authored question 6:/ }).click()

  await expect(page.getByRole('region', { name: 'Question workspace' }).getByText('ch05-AQ006', { exact: true })).toBeVisible()
  await expect(page.getByText('Which protein would definitely lack quaternary structure?')).toBeVisible()

  await page.getByRole('button', { name: /Show hint/ }).click()

  await expect(page.getByText('Orient')).toBeVisible()
})

test('student unlocks wrong-question review only after submitting the full chapter', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()

  await page.getByRole('radio', { name: /Affected males always transmit/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByLabel('Chapter progress')).toContainText('1 / 6')
  await expect(page.getByRole('radio', { name: /Affected males always transmit/ })).toBeDisabled()
  await expect(page.getByRole('term', { name: 'Correct answer' })).toHaveCount(0)
  await expect(page.getByRole('tabpanel', { name: 'What you need to know' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Word roots / memory hooks' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Try it yourself' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Each option' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Submit answer/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Authored question 1.*Wrong/ })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch05-AQ001')).toEqual({
    attempts: 0,
    isCorrect: false,
    selectedChoiceIds: [],
  })
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 1,
    isCorrect: false,
    selectedChoiceIds: ['e'],
  })

  await page.getByRole('button', { name: /Try again/ }).click()
  await expect(page.getByRole('button', { name: /Submit answer/ })).toBeVisible()
  await page.getByRole('radio', { name: /Affected females are impossible/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Marked for review' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Submit answer/ })).toHaveCount(0)
  await expect(page.getByText(/Submit all 6 questions to unlock wrong-question review/)).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 2,
    isCorrect: false,
    selectedChoiceIds: ['a'],
  })

  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByRole('heading', { name: 'Chapter 15 Question Summary' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(1\)/ })).toBeDisabled()

  await answerQuestion(page, 'ch15-AQ002', /50%/)
  await answerQuestion(page, 'ch15-AQ003', /50%/)
  await answerQuestion(page, 'ch15-AQ004', /single X chromosome/)
  await answerQuestion(page, 'ch15-AQ005', /All sons unaffected and all daughters carriers/)
  await answerQuestion(page, 'ch15-AQ006', /All daughters will be carriers/)

  await expect(page.getByLabel('Chapter progress')).toContainText('6 / 6')
  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByText(/Wrong-question review is unlocked/)).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(1\)/ })).toBeEnabled()

  await page.getByRole('button', { name: 'All chapters' }).click()
  await page.getByRole('button', { name: 'Review Chapter 15' }).click()
  await expect(page.getByRole('region', { name: 'Question workspace' }).getByText('ch15-AQ001', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()

  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await page.getByRole('button', { name: /Review wrong questions \(1\)/ }).click()
  await expect(page.getByRole('region', { name: 'Question workspace' }).getByText('ch15-AQ001', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()

  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /Only mothers can carry/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 3,
    isCorrect: false,
    selectedChoiceIds: ['b'],
  })

  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /Affected males are much more common/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 4,
    isCorrect: true,
    selectedChoiceIds: ['c'],
  })
})

test('student can review and correct the last wrong question after finishing chapter 15', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()

  await answerQuestion(page, 'ch15-AQ001', /Affected males are much more common/)
  await answerQuestionWithRetry(page, 'ch15-AQ002', /25%/, /50%/)
  await answerQuestion(page, 'ch15-AQ003', /50%/)
  await answerQuestion(page, 'ch15-AQ004', /single X chromosome/)
  await answerQuestion(page, 'ch15-AQ005', /All sons unaffected and all daughters carriers/)

  await openQuestion(page, 'ch15-AQ006')
  await page.getByRole('radio', { name: /Each daughter has a 50% chance to be a carrier/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()

  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /All daughters will be affected/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Marked for review' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toHaveCount(0)
  await expect(page.getByText(/Open chapter summary to start wrong-question review/)).toBeVisible()
  await expect(page.getByLabel('Chapter progress')).toContainText('6 / 6')
  await expect(page.getByLabel('Chapter progress')).toContainText('1 wrong')
  await expect(page.getByLabel('Chapter progress')).toContainText('Review ready')
  await expect(page.getByRole('button', { name: /Authored question 6.*Wrong.*2 tries/ })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ006')).toEqual({
    attempts: 2,
    isCorrect: false,
    selectedChoiceIds: ['a'],
  })

  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByRole('row', { name: /6 ch15-AQ006 Authored Submitted Wrong 2 0 Review/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(1\)/ })).toBeEnabled()

  await page.getByRole('button', { name: /Review wrong questions \(1\)/ }).click()
  await expect(page.getByRole('region', { name: 'Question workspace' }).getByText('ch15-AQ006', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()

  await page.getByRole('button', { name: /Authored question 6.*Wrong.*2 tries/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()

  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /Daughters inherit the father's Y chromosome/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ006')).toEqual({
    attempts: 3,
    isCorrect: false,
    selectedChoiceIds: ['d'],
  })

  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /All daughters will be carriers/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect(page.getByLabel('Correct answer')).toContainText('C. All daughters will be carriers.')
  await expect(page.getByLabel('Chapter progress')).toContainText('6 / 6')
  await expect(page.getByLabel('Chapter progress')).toContainText('0 wrong')
  await expect(page.getByLabel('Chapter progress')).toContainText('All correct')
  await expect(page.getByRole('button', { name: /Authored question 6.*Correct.*4 tries/ })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ006')).toEqual({
    attempts: 4,
    isCorrect: true,
    selectedChoiceIds: ['c'],
  })

  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByRole('row', { name: /6 ch15-AQ006 Authored Submitted Correct 2 2 Open/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(0\)/ })).toBeDisabled()
})

test('student uses the chapter summary table to inspect question status', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await page.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await page.getByRole('button', { name: 'Chapter summary' }).click()

  await expect(page.getByRole('row', { name: /1 ch05-AQ001 Authored Submitted Correct 1 0/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /2 ch05-AQ002 Authored Not submitted Not submitted 0 0/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(0\)/ })).toBeDisabled()
})

test('student sees an empty content state after local tables are cleared', async ({ page }) => {
  clearDatabase()

  await page.goto('/')
  await signInAs(page, 'cindy')

  await expect(page.getByRole('heading', { name: 'No study content loaded' })).toBeVisible()
  await expect(page.getByText(/Run migrations and import Markdown content/)).toBeVisible()
})

test('guided analysis hides answer-revealing reasoning walkthrough items after a wrong answer', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await page.getByRole('radio', { name: /Quaternary structure is present in every protein/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Guided review' })).toBeVisible()

  await page.getByRole('tab', { name: 'Reasoning walkthrough' }).click()

  // Pedagogical items are visible
  await expect(page.getByText(/Deconstruct the stem/)).toBeVisible()
  await expect(page.getByText(/Identify the biological principle/)).toBeVisible()
  await expect(page.getByText(/Identify pitfalls/)).toBeVisible()

  // Answer-revealing items are hidden
  await expect(page.getByText('Evaluate the options:')).toHaveCount(0)
  await expect(page.getByText(/A\. Quaternary structure/)).toHaveCount(0)
  await expect(page.getByText(/B\. Primary structure is held/)).toHaveCount(0)
  await expect(page.getByText(/C\. Primary structure is the amino acid sequence/)).toHaveCount(0)
  await expect(page.getByText(/D\. Tertiary structure is only the order/)).toHaveCount(0)
  await expect(page.getByText(/E\. Secondary structure is the assembly/)).toHaveCount(0)

  // Correct answer is not revealed
  await expect(page.getByLabel('Correct answer')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Each option' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Gap check' })).toHaveCount(0)
})

test('submitted question survives page reload and shows the same answer state', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await page.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect.poll(() => page.url()).toContain('chapter=')
  await expect.poll(() => page.url()).toContain('question=')
  const currentUrl = page.url()

  // Reload — mock session cookie survives, no re-sign-in needed
  await page.reload()

  // URL parameters survive reload
  await expect(page).toHaveURL(currentUrl)

  // Question is still shown as submitted (no login gate, already authenticated)
  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect(page.getByLabel('Correct answer')).toBeVisible()
  await expect(page.getByRole('radio', { name: /Primary structure is the amino acid sequence/ })).toBeDisabled()
})

test('chapter summary shows accurate initial and review try counts across a full review cycle', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()

  // First question: get it wrong twice (uses both initial tries)
  await openQuestion(page, 'ch15-AQ001')
  await page.getByRole('radio', { name: /Affected males always transmit/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /Affected females are impossible/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Marked for review' })).toBeVisible()

  // Submit remaining questions correctly
  await answerQuestion(page, 'ch15-AQ002', /50%/)
  await answerQuestion(page, 'ch15-AQ003', /50%/)
  await answerQuestion(page, 'ch15-AQ004', /single X chromosome/)
  await answerQuestion(page, 'ch15-AQ005', /All sons unaffected and all daughters carriers/)
  await answerQuestion(page, 'ch15-AQ006', /All daughters will be carriers/)

  // Chapter summary should show correct counters: 2 initial, 0 review for the wrong question
  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByRole('row', { name: /1 ch15-AQ001 Authored Submitted Wrong 2 0/ })).toBeVisible()

  // Enter review mode and use one review try
  await page.getByRole('button', { name: /Review wrong questions \(1\)/ }).click()
  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: /Only mothers can carry/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()

  // After one review try, counters show 2 initial, 1 review
  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByRole('row', { name: /1 ch15-AQ001 Authored Submitted Wrong 2 1 Review/ })).toBeVisible()
})

test('question with a data table renders the table but does not treat rows as answer choices', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  // ch05-AQ008 has a markdown table in its prompt
  await openQuestion(page, 'ch05-AQ008')

  // Table renders as HTML table
  await expect(page.locator('.questionDocument table')).toBeVisible()

  // Answer choices are A/B/C/D/E, not table rows
  const fieldset = page.locator('.choiceList')
  await expect(fieldset.getByRole('radio')).toHaveCount(5)
  await expect(fieldset.getByRole('radio').first()).toHaveAttribute('name', 'ch05-AQ008')
})

test('sign out clears the study URL and returns to the sign-in page', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  // Submit an answer so there is state to reset
  await page.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect.poll(() => page.url()).toContain('chapter=')
  await expect.poll(() => page.url()).toContain('question=')

  // Sign out
  await page.getByRole('button', { name: 'Sign out' }).click()

  // Back at sign-in page with no study query params
  await expect(page.getByLabel('Email or name')).toBeVisible()
  const signedOutUrl = new URL(page.url())
  expect(signedOutUrl.pathname).toBe('/')
  expect(signedOutUrl.search).toBe('')
})

test('all-correct chapter shows All correct status and disabled review button', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()

  // Answer all 6 questions correctly
  await answerQuestion(page, 'ch15-AQ001', /Affected males are much more common/)
  await answerQuestion(page, 'ch15-AQ002', /50%/)
  await answerQuestion(page, 'ch15-AQ003', /50%/)
  await answerQuestion(page, 'ch15-AQ004', /single X chromosome/)
  await answerQuestion(page, 'ch15-AQ005', /All sons unaffected and all daughters carriers/)
  await answerQuestion(page, 'ch15-AQ006', /All daughters will be carriers/)

  await expect(page.getByLabel('Chapter progress')).toContainText('All correct')
  await expect(page.getByLabel('Chapter progress')).toContainText('0 wrong')

  await page.getByRole('button', { name: 'Chapter summary' }).click()
  await expect(page.getByText('No wrong questions are waiting for review.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Review wrong questions \(0\)/ })).toBeDisabled()
})

test('wrong answer shows pedagogical guidance and Try again prompt', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  await page.getByRole('radio', { name: /Secondary structure is the assembly/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByText('Use the clues, then try again without the answer being shown.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Show hint/ })).toBeVisible()
})

test('student can reveal multiple hints before submitting an answer', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  // ch05-AQ001 has hints
  await page.getByRole('button', { name: /Show hint/ }).click()
  await expect(page.getByText('Orient')).toBeVisible()

  await page.getByRole('button', { name: /Show hint/ }).click()
  await expect(page.getByText('Concept')).toBeVisible()
})

test('student opens chapter study guide from dashboard and views essentials', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')

  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Study guide Chapter 5' }).click()

  await expect(page.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeVisible()
  await expect(page.locator('.studyGuideHeader').getByText('The Structure and Function of Large Biological Molecules')).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Essentials' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tab', { name: 'Concepts' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Misconceptions' })).toBeVisible()
  await expect(page.locator('.studyGuideArticle').getByRole('heading', { name: /Essentials/ }).first()).toBeVisible()

  // URL carries the guide parameter
  await page.waitForURL(/\?chapter=/)
  const url = new URL(page.url())
  expect(url.searchParams.get('chapter')).toBe('ch05')
  expect(url.searchParams.get('guide')).toBeTruthy()
})

test('student navigates between study guide sections and concept documents', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Study guide Chapter 5' }).click()

  // Switch to Concepts tab
  await page.getByRole('tab', { name: 'Concepts' }).click()
  await expect(page.getByRole('tab', { name: 'Concepts' })).toHaveAttribute('aria-selected', 'true')

  // Sidebar lists concept documents
  await expect(page.getByRole('button', { name: 'The Four Levels of Protein Structure' })).toBeVisible()

  // Select a specific concept
  await page.getByRole('button', { name: 'Lipids' }).click()
  await expect(page.getByRole('heading', { name: 'Lipids' })).toBeVisible()

  // Switch to Misconceptions tab
  await page.getByRole('tab', { name: 'Misconceptions' }).click()
  await expect(page.getByRole('tab', { name: 'Misconceptions' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.studyGuideArticle').getByRole('heading', { name: /Misconceptions/ }).first()).toBeVisible()
})

test('all chapters button returns to dashboard from study guide', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Study guide Chapter 5' }).click()

  await expect(page.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeVisible()

  await page.getByRole('button', { name: 'All chapters' }).click()
  await expect(page.getByRole('region', { name: 'Chapter dashboard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toHaveCount(0)

  // URL no longer carries guide or chapter params
  await page.waitForURL('/')
  const url = new URL(page.url())
  expect(url.searchParams.get('guide')).toBeNull()
  expect(url.searchParams.get('chapter')).toBeNull()
})

test('read more link in question analysis opens study guide in a new tab', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Cell biology', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 5' }).click()

  // Answer ch05-AQ001 correctly
  await page.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()

  // Read-more link points to a study guide document
  const readMoreLink = page.getByRole('link', { name: 'The Four Levels of Protein Structure' })
  await expect(readMoreLink).toBeVisible()

  const href = await readMoreLink.getAttribute('href')
  expect(href).toContain('chapter=ch05')
  expect(href).toContain('guide=')
  expect(href).toContain('protein-structure-levels')
  await expect(readMoreLink).toHaveAttribute('target', '_blank')
  await expect(readMoreLink).toHaveAttribute('rel', 'noreferrer')
})

test('chapter timer appears after first submission and updates', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()

  // No timer before any submission
  await expect(page.getByLabel('Chapter elapsed time')).toHaveCount(0)

  // Submit first answer
  await page.getByRole('radio', { name: /Affected males are much more common/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  // Timer appears after first submission (chapter has 6 questions, 1 submitted)
  await expect(page.getByLabel('Chapter elapsed time')).toBeVisible()
  await expect(page.getByLabel('Chapter elapsed time')).toContainText(/^\d+ sec/)
})

async function answerQuestion(page, questionId, choiceName) {
  await openQuestion(page, questionId)
  await page.getByRole('radio', { name: choiceName }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
}

async function answerQuestionWithRetry(page, questionId, wrongChoiceName, correctChoiceName) {
  await answerQuestion(page, questionId, wrongChoiceName)
  await expect(page.getByRole('button', { name: /Try again/ })).toBeVisible()
  await page.getByRole('button', { name: /Try again/ }).click()
  await page.getByRole('radio', { name: correctChoiceName }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
}

async function openQuestion(page, questionId) {
  const questionNumber = Number(questionId.match(/AQ0*(\d+)/)?.[1])
  await page.getByRole('button', { name: new RegExp(`Authored question ${questionNumber}:`) }).click()
}
