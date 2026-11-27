import { expect, test } from '@playwright/test'

import { latestAttemptSummary, queryText, resetDatabase, tableCounts } from './support/local-db.mjs'
import { signInAs } from './support/local-auth.mjs'

test.skip(process.env.BIOBLOOM_ENABLE_ADMIN_RESET !== 'false', 'Run with bulk resets disabled.')

test.beforeEach(() => resetDatabase())
test.afterAll(() => resetDatabase())

test('private production site allows chapter clearing and rejects every bulk reset', async ({ page, request }) => {
  queryText(`
    insert into question_attempts (student_id, question_id, selected_choice_ids, is_correct, attempt_number)
    values
      ('student-demo', 'ch15-AQ001', array['a'], false, 1),
      ('student-demo', 'ch15-AQ001', array['b'], false, 2),
      ('student-demo', 'ch05-AQ001', array['b'], false, 1);
  `)
  const counts = tableCounts()
  const otherChapterAttempt = await latestAttemptSummary('ch05-AQ001')

  const unauthenticated = await request.post('/api/admin/reset', {
    data: { scope: 'chapter', chapterId: 'ch15' },
  })
  expect(unauthenticated.status()).toBe(401)
  expect(tableCounts()).toEqual(counts)

  await page.goto('/')
  await expect(page.getByLabel('Site password')).toBeVisible()
  // next start binds to 0.0.0.0 locally; keep the browser on the configured origin.
  const siteAccess = await page.request.post('/api/site-access', {
    form: { password: process.env.BIOBLOOM_SITE_PASSWORD, returnTo: '/' },
    maxRedirects: 0,
  })
  expect(siteAccess.status()).toBe(303)
  await page.goto('/')
  await signInAs(page, 'admin')
  for (const name of ['Delete study data', 'Delete questions', 'Delete all']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0)
  }

  for (const scope of ['study', 'questions', 'all']) {
    const status = await page.evaluate(async (scope) => {
      const response = await fetch('/api/admin/reset', {
        body: JSON.stringify({ scope }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      return response.status
    }, scope)
    expect(status).toBe(403)
  }
  expect(tableCounts()).toEqual(counts)

  await page.getByLabel('Chapter to clear').selectOption('ch15')
  await page.getByRole('button', { name: 'Clear chapter answers', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Chapter 15: The Chromosomal Basis of Inheritance')
  await page.getByRole('button', { name: 'Confirm clear chapter answers', exact: true }).click()
  await expect(page.getByText(/Answers cleared for Chapter 15/)).toBeVisible()
  await expect.poll(() => tableCounts()).toEqual({ ...counts, attempts: 1 })
  expect(await latestAttemptSummary('ch05-AQ001')).toEqual(otherChapterAttempt)
  await expect(page.locator('.adminSummary > div').filter({ hasText: 'Submitted questions' }).locator('strong')).toHaveText('1')

  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await signInAs(page, 'cindy')
  await page.getByRole('button', { name: 'Genetics', exact: true }).click()
  await page.getByRole('button', { name: 'Start Chapter 15' }).click()
  await page.getByRole('radio', { name: /Affected males always transmit/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()
  await expect.poll(async () => (await latestAttemptSummary('ch15-AQ001')).attempts).toBe(1)
})
