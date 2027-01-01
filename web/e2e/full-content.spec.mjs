import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

import {
  clearDatabase,
  databaseUrl,
  importContent,
  migrateDatabase,
  queryText,
  tableCounts,
} from './support/local-db.mjs'
import { signInAs } from './support/local-auth.mjs'

test.describe.configure({ mode: 'serial' })

const testPapers = "student_id = 'student-demo' and paper_key in ('2019.v2','2024','2025','semi-2023','original-g.v2')"

test.beforeAll(() => {
  if (!['localhost', '127.0.0.1'].includes(new URL(databaseUrl).hostname)) throw new Error('Use a local test database')
  migrateDatabase()
  if (queryText('select 1 from mock_attempts where ' + testPapers).trim()) throw new Error('Use an empty test database')
  if (!queryText('select year from open_mock_papers where year=2025').trim()) {
    execFileSync(process.execPath, ['scripts/db/import-open-mock-paper.mjs', '2025', '../raw/usabo-open-exam/markdown/2025/2025_OpenExam.md'], {
      env: { ...process.env, DATABASE_URL: databaseUrl },
    })
  }
})

test.beforeEach(() => {
  clearDatabase()
  importContent('db:import:full')
})

test.afterEach(() => {
  queryText('delete from mock_attempts where ' + testPapers)
})

test.afterAll(() => {
  clearDatabase()
})

test('student can open the dashboard and practice from the full question database', async ({ page }) => {
  expect(tableCounts()).toEqual({
    attempts: 0,
    chapters: 56,
    questions: 2050,
  })

  await page.goto('/')
  await signInAs(page, 'cindy')

  await expect(page.getByRole('region', { name: 'Chapter dashboard' })).toBeVisible()
  await expect(page.getByLabel('Overall student progress')).toContainText('0 / 2050')
  await page.getByRole('button', { name: 'Biosystematics', exact: true }).click()
  await expect(page.getByRole('row', { name: /Chapter 1.*0 \/ 19 submitted.*Not started/ })).toBeVisible()
  await page.getByRole('button', { name: 'Ecology', exact: true }).click()
  await expect(page.getByRole('row', { name: /Chapter 56.*0 \/ 15 submitted.*Not started/ })).toBeVisible()

  await page.getByRole('button', { name: 'Start Chapter 56' }).click()

  await expect(page.getByRole('region', { name: 'Question workspace' })).toBeVisible()
  await expect(page.getByText('Question 1 of 15')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Question workspace' }).getByText('ch56-AQ001', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '11-15' }).click()
  await expect(page.getByRole('button', { name: /USABO question 15.*Not submitted/ })).toBeVisible()

  await page.getByRole('button', { name: 'All chapters' }).click()
  await expect(page.getByRole('region', { name: 'Chapter dashboard' })).toBeVisible()
  await expect(page.getByLabel('Overall student progress')).toContainText('0 / 2050')
})

test('January navigation, a synced break and graph review preserve the answer on a phone', async ({ page, browser }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await signInAs(page, 'cindy')
  const nav = page.getByRole('navigation', { name: 'Study sections' })
  const select = name => nav.getByRole('button', { name, exact: true })
  const click = name => page.getByRole('button', { name, exact: true }).click()
  await expect(select('December review')).toBeInViewport()
  await select('January study map').click()
  await expect(page.getByRole('heading', { name: 'January study map' })).toBeVisible()
  await expect(select('January study map')).toHaveAttribute('aria-current', 'page')
  await page.reload()
  await expect(select('January study map')).toHaveAttribute('aria-current', 'page')
  await select('Mock exams').click()
  await click('Open paper for BioBloom original G')
  await expect(page.getByText(/2026-style practice/)).toBeVisible()
  await click('Start 50-minute mock')
  await click('Question 50, unanswered')
  const graph = page.getByRole('figure', { name: 'Juveniles reaching adulthood (%)' })
  await expect(graph).toBeVisible()
  await expect(graph).toContainText('Exposed')
  await expect(page.getByText('Worked solution')).toHaveCount(0)
  await page.getByRole('radio', { name: /Pale snails do better in each habitat and overall/ }).click()
  await click('Pause · 1 left')
  await expect(page.getByRole('heading', { name: 'Exam paused' })).toBeVisible()
  await expect(graph).toHaveCount(0)
  await expect(page.getByText('Synced to account')).toBeVisible()
  const other = await browser.newPage()
  await other.goto('/?study=mock&paper=original-g')
  await signInAs(other, 'cindy')
  await expect(other.getByRole('heading', { name: 'Exam paused' })).toBeVisible()
  await expect(other.getByRole('radio')).toHaveCount(0)
  await other.getByRole('button', { name: 'Resume exam' }).click()
  await expect(other.getByRole('button', { name: 'No pauses left' })).toBeDisabled()
  await expect(other.getByText('Synced to account')).toBeVisible()
  await other.close()
  await page.reload()
  await expect(page.getByRole('button', { name: 'No pauses left' })).toBeDisabled()
  await expect(page.getByRole('radio', { name: /Pale snails do better in each habitat and overall/ })).toBeChecked()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('article').getByRole('button', { name: 'Finish exam' }).click()
  await click('Submit exam')
  await expect(page.getByText('You chose C')).toBeVisible()
  await expect(page.getByText('Answer B', { exact: true })).toBeVisible()
  await expect(page.getByText('Synced to account')).toBeVisible()
  await page.reload()
  await expect(graph).toBeVisible()
  await expect(page.getByText('You chose C')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await click('Pale')
  await expect(page.getByText('Correct.', { exact: true })).toBeVisible()
  await expect(page.getByText('Synced to account')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Pale', exact: true })).toBeDisabled()
  await expect(page.getByText('Answer B', { exact: true })).toBeVisible()
  await expect(page.getByText('You chose C')).toBeVisible()
  await expect(page.getByRole('button', { name: /retry without|check my answer/i })).toHaveCount(0)
  await expect(page.getByRole('radio')).toHaveCount(0)
  await expect(page.locator('.mockScore')).toContainText('0 / 50')
  await expect(page.getByText('Synced to account')).toBeVisible()
})

test('a completed 2025 Open from the old browser replaces a blank start and opens as results in a fresh browser', async ({ page, browser }) => {
  const other = await browser.newPage()
  await other.goto('/?study=mock&year=2025')
  await signInAs(other, 'cindy')
  await other.getByRole('button', { name: 'Start 50-minute mock' }).click()
  await expect(other.getByText('Synced to account')).toBeVisible()

  await page.goto('/?study=mock')
  await page.evaluate(() => {
    localStorage.setItem('biobloom.openMocks.v1.student-demo', JSON.stringify({
      2025: {
        startedAt: Date.now() - 2_400_000, submittedAt: Date.now() - 1_000, currentQuestionId: '2025-Q50',
        answers: { '2025-Q01': ['c'] }, flagged: ['2025-Q01'],
      },
    }))
  })
  await signInAs(page, 'cindy')
  await expect(page.getByText('Synced to account')).toBeVisible()
  await expect(page.getByRole('button', { name: 'View results for 2025', exact: true })).toBeVisible()

  await other.reload()
  await expect(other.getByText('Submitted', { exact: true })).toBeVisible()
  // Questions 18, 19 and 49 are unscored.
  await expect(other.locator('.mockScore')).toContainText('1 / 47')
  await other.getByRole('button', { name: 'Question 3, different key, flagged' }).click()
  await expect(other.getByText('Which side chain usually carries a charge at pH 7.4?')).toBeVisible()
  await expect(other.locator('.prepChoice[data-incorrect="true"]')).toContainText('Glutamic acid')
  await expect(other.locator('.prepChoice[data-incorrect="true"] .prepChoiceLetter')).toHaveText('D')
  await expect(other.getByText('You earned credit on your timed paper.')).toBeVisible()
  await expect(other.locator('.openAnswers')).toContainText('Your answer D')
  await other.getByRole('button', { name: 'Question 30, unanswered' }).click()
  await expect(other.locator('.openAnswers')).toContainText('Class key B')
  await other.getByRole('button', { name: 'Ask in class', exact: true }).click()
  await expect(other.getByText('Synced to account')).toBeVisible()
  await expect(other.getByText('Start 50-minute mock')).toHaveCount(0)
  await other.close()

  const fresh = await browser.newPage()
  await fresh.goto('/?study=mock')
  await signInAs(fresh, 'cindy')
  await expect(fresh.getByRole('button', { name: 'View results for 2025', exact: true })).toBeVisible()
  await expect(fresh.getByText(/^1 of \d+ activities complete$/)).toBeVisible()
  await fresh.getByRole('button', { name: 'View results for 2025' }).click()
  await fresh.getByRole('button', { name: 'Q30', exact: true }).click()
  await expect(fresh.getByRole('heading', { name: 'Question 30' })).toBeVisible()
  await fresh.getByRole('button', { name: 'Got it' }).click()
  await expect(fresh.getByRole('button', { name: 'Q30', exact: true })).toHaveCount(0)
  await expect(fresh.locator('.mockScore')).toContainText('1 / 47')
  await expect(fresh.getByText('Synced to account')).toBeVisible()
  await fresh.close()
})

test('2019 uses class numbers, keeps the original score and resumes at the next miss', async ({ page }) => {
  await page.goto('/?study=mock&year=2019')
  await page.evaluate(() => {
    localStorage.setItem('biobloom.openMocks.v1.student-demo', JSON.stringify({
      '2019.v2': {
        startedAt: Date.now() - 2_400_000, submittedAt: Date.now() - 1_000, currentQuestionId: '2019-Q20',
        answers: { '2019-Q20': ['b'] }, flagged: [],
      },
    }))
  })
  await signInAs(page, 'cindy')
  await expect(page.getByRole('heading', { name: 'Question 21' })).toBeVisible()
  await expect(page.locator('.openCaution')).toContainText('β₁ and cAMP')
  await expect(page.locator('.mockScore')).toContainText('0 / 50')
  await page.getByRole('button', { name: 'Got it' }).click()
  await expect(page.getByText('Synced to account')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Question 1', exact: true })).toBeVisible()
  await expect(page.getByText('30 min review · 49 left')).toBeVisible()
  await page.getByRole('button', { name: 'Question 21, missed, reviewed' }).click()
  await expect(page.locator('.openAnswers')).toContainText('Your answer B')
  await expect(page.locator('.mockScore')).toContainText('0 / 50')
})

test('student can undo an empty start and take an illustrated semifinal entirely in the app', async ({ page, browser }) => {
  await page.goto('/')
  await signInAs(page, 'cindy')
  const click = name => page.getByRole('button', { name, exact: true }).click()
  await click('Mock exams')
  await click('Open paper for 2024')
  await click('Start 50-minute mock')
  await click('All mock exams')
  await click('Undo empty start for 2024 USABO Open')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Open paper for 2024', exact: true })).toBeVisible()

  await click('Open paper for 2023 Semifinal')
  await click('Start 120-minute mock')
  await page.setViewportSize({ width: 390, height: 844 })
  const figures = page.locator('.prepChoice img')
  await expect(figures).toHaveCount(5)
  for (const image of await figures.all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => element.decode())
  }
  await expect(page.locator('.mockSplit')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.locator('.prepChoice').nth(1).click()
  await click('Question 101, unanswered')
  await expect(page.getByText(/cheater and co-operator/)).toBeVisible()
  await page.locator('.prepQuestion img').evaluate(element => element.decode())
  await click('Question C1, unanswered')
  await page.getByRole('textbox').fill('My explanation')
  await click('Pause · 1 left')
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await page.reload()
  await click('Resume exam')
  await expect(page.getByRole('button', { name: 'No pauses left' })).toBeDisabled()
  await expect(page.getByRole('textbox')).toHaveValue('My explanation')
  await expect(page.getByRole('link', { name: /open file|open paper|acrobat/i })).toHaveCount(0)
  await click('Finish exam')
  await click('Submit exam')
  await click('Question C1, unscored')
  await expect(page.getByText('My explanation')).toBeVisible()
  await expect(page.getByText(/BioBloom study guide/)).toBeVisible()
  await click('Question 1, correct')
  await expect(page.getByText('Answer key')).toBeVisible()
  const score = await page.locator('.mockScore').textContent()
  await click('Question 2, unanswered')
  await expect(page.getByText(/Lysosomes actively accumulate protons/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await click('Rises')
  await expect(page.getByText('Incorrect.')).toBeVisible()
  await expect(page.getByText('Answer key', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Rises' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Falls' })).toBeDisabled()
  await expect(page.getByText('Answer key', { exact: true })).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /retry without|check my answer/i })).toHaveCount(0)
  await expect(page.getByText(/Lysosomes actively accumulate protons/)).toBeVisible()
  await expect(page.locator('.mockScore')).toHaveText(score)
  await click('Got it')
  await expect(page.getByText('Synced to account')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Question 3', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Question 2, unanswered' })).toHaveAccessibleDescription('Review complete')
  await expect(page.getByText('Synced to account')).toBeVisible()
  await click('Ask in class')
  await expect(page.getByRole('button', { name: 'Question 3, unanswered, ask in class' })).toBeVisible()
  await expect(page.getByText('Synced to account')).toBeVisible()
  const fresh = await browser.newPage()
  await fresh.goto('/?study=mock&paper=semi-2023')
  await signInAs(fresh, 'cindy')
  await expect(fresh.locator('.mockScore')).toHaveText(score)
  await expect(fresh.getByRole('button', { name: 'Question 2, unanswered' })).toHaveAccessibleDescription('Review complete')
  await expect(fresh.getByRole('button', { name: 'Question 3, unanswered, ask in class' })).toBeVisible()
  await fresh.getByRole('button', { name: 'Question C1, unscored' }).click()
  await expect(fresh.getByText('My explanation')).toBeVisible()
  await fresh.close()
})
