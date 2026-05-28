import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { expect, test } from '@playwright/test'

const databaseUrl = process.env.DATABASE_URL ?? 'postgres://localhost/biobloom_dev'
const webRoot = fileURLToPath(new URL('..', import.meta.url))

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

  await expect(page.getByRole('heading', { name: 'BioBloom' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Question workspace' })).toBeVisible()
  await expect(page.getByText('Question 1 of 67')).toBeVisible()
  await expect(page.getByLabel('Question set summary')).toContainText('30 authored, 37 USABO')

  await page.getByLabel('Chapter').selectOption('ch15')

  await expect(page.getByText('Question 1 of 69')).toBeVisible()
  await expect(page.getByRole('heading', { name: /ch15-AQ001/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /USABO question 31/ })).toBeVisible()
})

test('student navigates questions and reveals hints', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: /Next question/ }).click()
  await expect(page.getByText('Question 2 of 67')).toBeVisible()

  await page.getByRole('button', { name: /Previous question/ }).click()
  await expect(page.getByText('Question 1 of 67')).toBeVisible()

  await page.getByLabel('Jump to question').selectOption('2010-Q01')

  await expect(page.getByRole('heading', { name: /2010 Q01/ })).toBeVisible()
  await expect(page.getByText('Choose all that apply')).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(5)

  await page.getByRole('button', { name: /Show hint/ }).click()

  await expect(page.getByText('Orient')).toBeVisible()
})

test('student submits, revisits submitted state, and practices again', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Chapter').selectOption('ch15')

  await page.getByRole('radio', { name: /Affected males always transmit/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('radio', { name: /Affected males always transmit/ })).toBeDisabled()
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 1,
    isCorrect: false,
    selectedChoiceIds: ['b'],
  })

  await page.reload()

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByRole('radio', { name: /Affected males always transmit/ })).toBeChecked()

  await page.getByRole('button', { name: /Practice again/ }).click()
  await expect(page.getByRole('radio', { name: /Affected males always transmit/ })).toBeEnabled()

  await page.getByRole('radio', { name: /Affected males are much more common/ }).click()
  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('ch15-AQ001')).toEqual({
    attempts: 2,
    isCorrect: true,
    selectedChoiceIds: ['a'],
  })
})

test('student submits a multi-answer question as a choice set', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Jump to question').selectOption('2010-Q25')

  await expect(page.getByText('Choose all that apply')).toBeVisible()

  for (const option of [
    /Tryptophan, tyrosine/,
    /L-Isoleucine/,
    /L-Histidine/,
    /L-Lysine/,
    /L-Proline/,
  ]) {
    await page.getByRole('checkbox', { name: option }).check()
  }

  await page.getByRole('button', { name: /Submit answer/ }).click()

  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect.poll(() => latestAttemptSummary('2010-Q25')).toEqual({
    attempts: 1,
    isCorrect: true,
    selectedChoiceIds: ['a', 'b', 'c', 'd', 'e'],
  })
})

test('student studies table and figure questions rendered from Markdown', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Chapter').selectOption('ch15')
  await page.getByLabel('Jump to question').selectOption('2013-Q40')

  const table = page.getByRole('table')
  await expect(table).toContainText('22')
  await expect(page.getByRole('radio', { name: /EFHG/ })).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(5)

  await page.getByLabel('Chapter').selectOption('ch05')
  await page.getByLabel('Jump to question').selectOption('2013-Q08')

  const figure = page.getByRole('img', { name: 'Question 8 figure 1' })
  await expect(figure).toBeVisible()
  await expect(figure).toHaveAttribute(
    'src',
    '/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png',
  )

  const assetResponse = await page.request.get(
    '/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png',
  )
  expect(assetResponse.ok()).toBe(true)
  expect(assetResponse.headers()['content-type']).toContain('image/png')
})

test('student sees an empty content state after local tables are cleared', async ({ page }) => {
  clearDatabase()

  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'No study content loaded' })).toBeVisible()
  await expect(page.getByText(/Run migrations and import Markdown content/)).toBeVisible()
})

function migrateDatabase() {
  runNpmScript('db:migrate')
}

function resetDatabase() {
  runNpmScript('db:clear')
  runNpmScript('db:import')
}

function clearDatabase() {
  runNpmScript('db:clear')
}

function runNpmScript(script) {
  execFileSync('npm', ['run', script], {
    cwd: webRoot,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
    },
    stdio: 'pipe',
  })
}

async function latestAttemptSummary(questionId) {
  const output = execFileSync(
    'psql',
    [
      databaseUrl,
      '-tA',
      '-c',
      `
        select
          json_build_object(
            'attempts', count(*) over (),
            'isCorrect', is_correct,
            'selectedChoiceIds', selected_choice_ids
          )
        from question_attempts
        where student_id = 'student-demo' and question_id = '${sqlString(questionId)}'
        order by submitted_at desc, id desc
        limit 1;
      `,
    ],
    {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
      },
      encoding: 'utf8',
    },
  )
  const trimmedOutput = output.trim()

  if (!trimmedOutput) {
    return {
      attempts: 0,
      isCorrect: false,
      selectedChoiceIds: [],
    }
  }

  return JSON.parse(trimmedOutput)
}

function sqlString(value) {
  return value.replaceAll("'", "''")
}
