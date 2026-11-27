import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

import { parseQuestionTextMarkdown } from '../lib/study-content-from-markdown.mjs'

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))
const [yearArg, fileArg] = process.argv.slice(2)
const year = Number(yearArg)
const expectedCount = { 2025: 50, 2026: 49 }[year]
if (!expectedCount || !fileArg || !process.env.DATABASE_URL) {
  throw new Error('Set DATABASE_URL and run node scripts/db/import-open-mock-paper.mjs <2025|2026> <paper.md>')
}

const filePath = path.resolve(fileArg)
const markdown = await readFile(filePath, 'utf8')
const sections = markdown.split(/^## Question (\d+)\s*$/m).slice(1)
if (sections.length !== expectedCount * 2) {
  throw new Error(`${year} requires ${expectedCount} question sections, found ${sections.length / 2}`)
}

const questions = []
for (let number = 1; number <= expectedCount; number++) {
  const offset = (number - 1) * 2
  const id = `${year}-Q${String(number).padStart(2, '0')}`
  if (Number(sections[offset]) !== number) throw new Error(`Expected ${id} in source order`)
  const fields = sections[offset + 1]
    .split(/^### (Hint|Answer|Explanation)[ \t]*$/m).map((section) => section.trim())
  const [text, hintHeading, hint, answerHeading, answer, explanationHeading, explanation] = fields
  const unscored = answer === 'Unscored'
  const answerLetters = unscored ? [] : (answer ?? '').split(',').map((letter) => letter.trim())
  const validAnswers = answerLetters.every((letter) => /^[A-E]$/.test(letter))
    && new Set(answerLetters).size === answerLetters.length
  if (fields.length !== 7 || [hintHeading, answerHeading, explanationHeading].join(',') !== 'Hint,Answer,Explanation'
    || !text || !hint || !validAnswers || !explanation) {
    throw new Error(`${id} needs a prompt, hint, answer letters or Unscored, and explanation`)
  }
  const { promptMarkdown, choices } = parseQuestionTextMarkdown(text, { filePath, repoRoot })
  if (!promptMarkdown || choices.map((choice) => choice.label).join('') !== 'ABCDE') {
    throw new Error(`${id} needs choices A–E in source order`)
  }
  for (const block of [promptMarkdown, ...choices.map((choice) => choice.markdown)]) {
    for (const [, asset] of block.matchAll(/!\[[^\]]*]\(\/api\/content-assets\/([^)]+)\)/g)) {
      await access(path.resolve(repoRoot, decodeURIComponent(asset)))
    }
  }
  questions.push({
    id, number, promptMarkdown, choices, explanation,
    format: 'single',
    correctChoiceIds: answerLetters.map((letter) => letter.toLowerCase()),
    ...(unscored ? { unscored: true } : {}),
    hints: [{ title: 'Hint', body: hint }],
  })
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  await client.query(`
    insert into open_mock_papers (year, questions) values ($1, $2::jsonb)
    on conflict (year) do update set questions = excluded.questions
  `, [year, JSON.stringify(questions)])
  console.log(`Imported ${questions.length} mock-only questions for ${year}`)
} finally {
  await client.end()
}
