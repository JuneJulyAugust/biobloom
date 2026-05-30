import { expect, test } from '@playwright/test'

import {
  importContent,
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
