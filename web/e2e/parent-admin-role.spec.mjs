import { expect, test } from '@playwright/test'

import {
  importContent,
  latestAttemptSummary,
  migrateDatabase,
  queryText,
  resetDatabase,
  tableCounts,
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

test('parent opens dashboard and reviews progress from latest attempts', async ({ page }) => {
  await seedAttempt('ch05-AQ001', ['b'])
  await seedAttempt('ch05-AQ002', ['d'])

  await page.goto('/')
  await signInAs(page, 'fang')

  await expect(page.getByRole('heading', { name: 'Parent Progress' })).toBeVisible()
  await expect(page.locator('.linkedStudent')).toHaveText('Cindy')
  await expect(page.getByLabel('Cindy progress metrics')).toContainText('2 / 73')
  await expect(page.getByLabel('Cindy progress metrics')).toContainText('Wrong-question queue1')
  await expect(page.getByText('The Structure and Function of Large Biological Molecules')).toBeVisible()
  await expect(page.getByText('ch05/protein-structure-levels')).toBeVisible()
})

test('parent wrong queue follows the latest attempt, not old history', async ({ page }) => {
  await seedAttempt('ch05-AQ001', ['b'])
  await seedAttempt('ch05-AQ001', ['c'])

  await page.goto('/')
  await signInAs(page, 'fang')

  await expect(page.getByLabel('Cindy progress metrics')).toContainText('1 / 73')
  await expect(page.getByLabel('Cindy progress metrics')).toContainText('Wrong-question queue0')
  await expect(page.getByText('No weak concepts yet')).toBeVisible()
  expect(Number(queryText('select count(*) from question_attempts;').trim())).toBe(2)
})

test('admin clears local tables and the student sees the empty state', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'admin')

  await expect(page.getByRole('heading', { name: 'Local Database Controls' })).toBeVisible()
  await expect(page.getByText('Imported chapters')).toBeVisible()
  await expect(page.locator('.adminSummary')).toContainText('2')

  await page.getByRole('button', { name: /Delete all/ }).click()
  await expect(page.getByRole('dialog', { name: /Confirm delete all/ })).toBeVisible()
  await page.getByRole('button', { name: 'Confirm delete all' }).click()

  await expect(page.getByText(/All local study data deleted/)).toBeVisible()
  await expect.poll(() => tableCounts()).toEqual({
    attempts: 0,
    chapters: 0,
    questions: 0,
  })

  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAs(page, 'cindy')

  await expect(page.getByRole('heading', { name: 'No study content loaded' })).toBeVisible()
})

test('admin reset is recoverable after content import', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'admin')
  await page.getByRole('button', { name: /Delete all/ }).click()
  await page.getByRole('button', { name: 'Confirm delete all' }).click()
  await expect.poll(() => tableCounts()).toEqual({
    attempts: 0,
    chapters: 0,
    questions: 0,
  })

  importContent()
  await page.reload()

  await expect(page.getByRole('heading', { name: 'Local Database Controls' })).toBeVisible()
  await expect(page.getByText('Imported chapters')).toBeVisible()
  await expect(page.locator('.adminSummary')).toContainText('2')
})

test('admin clears one chapter and the student can submit it again', async ({ page }) => {
  await seedAttempt('ch15-AQ001', ['a'])
  await seedAttempt('ch15-AQ001', ['b'])
  await seedAttempt('ch15-AQ002', ['c'])
  await seedAttempt('ch05-AQ001', ['b'])
  const otherChapterAttempt = await latestAttemptSummary('ch05-AQ001')
  const contentCounts = tableCounts()

  await page.goto('/')
  await signInAs(page, 'admin')
  await expect(page.getByRole('button', { name: 'Clear chapter answers', exact: true })).toBeDisabled()
  await page.getByLabel('Chapter to clear').selectOption('ch15')
  await page.getByRole('button', { name: 'Clear chapter answers', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Chapter 15: The Chromosomal Basis of Inheritance')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  expect(tableCounts()).toEqual(contentCounts)

  await page.getByRole('button', { name: 'Clear chapter answers', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm clear chapter answers', exact: true }).click()
  await expect(page.getByText(/Answers cleared for Chapter 15/)).toBeVisible()
  await expect.poll(() => tableCounts()).toEqual({ ...contentCounts, attempts: 1 })
  expect(await latestAttemptSummary('ch05-AQ001')).toEqual(otherChapterAttempt)
  await expect(page.locator('.adminSummary > div').filter({ hasText: 'Submitted questions' }).locator('strong')).toHaveText('1')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()
  await page.getByRole('radio', { name: /Affected males always transmit/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect.poll(async () => (await latestAttemptSummary('ch15-AQ001')).attempts).toBe(1)
  expect(queryText("select attempt_number from question_attempts where question_id = 'ch15-AQ001';").trim()).toBe('1')
})

test('parent sees weak concepts derived from wrong answers', async ({ page }) => {
  await seedAttempt('ch15-AQ001', ['a'])
  await seedAttempt('ch15-AQ002', ['c'])

  await page.goto('/')
  await signInAs(page, 'fang')

  await expect(page.getByRole('heading', { name: 'Parent Progress' })).toBeVisible()
  // Weak concepts appear when there are wrong answers
  await expect(page.getByText('ch15/sex-linked-inheritance')).toBeVisible()
})

test('parent sees per-chapter progress rows after activity in multiple chapters', async ({ page }) => {
  await seedAttempt('ch05-AQ001', ['b'])
  await seedAttempt('ch15-AQ001', ['a'])

  await page.goto('/')
  await signInAs(page, 'fang')

  // Both chapters appear in parent progress with correct counts
  await expect(page.getByText('The Structure and Function of Large Biological Molecules')).toBeVisible()
  await expect(page.getByText('The Chromosomal Basis of Inheritance')).toBeVisible()
  await expect(page.getByLabel('Cindy progress metrics')).toContainText('2 / 73')
})

test('admin panel displays accurate imported chapter and question counts', async ({ page }) => {
  await page.goto('/')
  await signInAs(page, 'admin')

  await expect(page.getByRole('heading', { name: 'Local Database Controls' })).toBeVisible()
  await expect(page.getByText('Imported chapters')).toBeVisible()
  // Light profile: 2 chapters (ch05, ch15), 73 questions (67 + 6)
  await expect(page.locator('.adminSummary')).toContainText('2')
  await expect(page.locator('.adminSummary')).toContainText('73')

  // Admin can see the reset button
  await expect(page.getByRole('button', { name: /Delete all/ })).toBeVisible()
})

async function seedAttempt(questionId, selectedChoiceIds) {
  const selectedChoiceSql = selectedChoiceIds.map((choiceId) => `'${choiceId}'`).join(',')

  queryText(`
    insert into question_attempts (
      student_id,
      question_id,
      selected_choice_ids,
      is_correct,
      attempt_number
    )
    select
      'student-demo',
      q.id,
      array[${selectedChoiceSql}]::text[],
      q.correct_choice_ids = array[${selectedChoiceSql}]::text[],
      coalesce(
        (select max(a.attempt_number) from question_attempts a
         where a.student_id = 'student-demo' and a.question_id = '${questionId}'),
        0
      ) + 1
    from questions q
    where q.id = '${questionId}';
  `)
}
