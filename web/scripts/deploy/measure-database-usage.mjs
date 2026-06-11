import pg from 'pg'

import {
  renderDatabaseUsageSummary,
  summarizeDatabaseUsage,
} from '../lib/database-egress-measure.mjs'

const { Client } = pg

function databaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required, for example postgres://localhost/biobloom_dev')
  }

  return process.env.DATABASE_URL
}

async function rowsByQuery(client, queries) {
  const entries = []

  for (const [key, sql] of Object.entries(queries)) {
    const result = await client.query(sql)
    entries.push([key, result.rows])
  }

  return Object.fromEntries(entries)
}

const legacyQueries = {
  chapters: 'select id, number, title, focus from chapters order by number',
  questions: `
    select
      id,
      chapter_id,
      kind,
      source_order,
      title,
      prompt,
      prompt_markdown,
      difficulty,
      correct_choice_ids,
      concept_ids,
      explanation_plain_words,
      explanation_core_rule,
      explanation_answer,
      read_more
    from questions
    order by chapter_id, source_order
  `,
  choices: 'select question_id, choice_id, label, body, body_markdown, position from question_choices order by question_id, position',
  hints: 'select question_id, position, title, body from question_hints order by question_id, position',
  analysisSections: `
    select question_id, section_key, title, position, items
    from question_analysis_sections
    order by question_id, position
  `,
  studyDocuments: `
    select chapter_id, document_id, kind, title, summary, body_markdown, position
    from chapter_study_documents
    order by chapter_id, kind, position
  `,
  attempts: `
    select
      id::int,
      student_id,
      question_id,
      selected_choice_ids,
      is_correct,
      submitted_at,
      attempt_number
    from question_attempts
    order by submitted_at desc, id desc
  `,
}

const optimizedQueries = {
  chapters: 'select id from chapters order by number',
  questions: 'select id from questions order by chapter_id, source_order',
  attempts: legacyQueries.attempts,
}

const client = new Client({ connectionString: databaseUrl() })
await client.connect()

try {
  const legacyRows = await rowsByQuery(client, legacyQueries)
  const optimizedRows = await rowsByQuery(client, optimizedQueries)
  const summary = summarizeDatabaseUsage({
    legacyQueryCount: Object.keys(legacyQueries).length,
    legacyRows,
    optimizedQueryCount: Object.keys(optimizedQueries).length,
    optimizedRows,
  })

  console.log(renderDatabaseUsageSummary(summary))
} finally {
  await client.end()
}
