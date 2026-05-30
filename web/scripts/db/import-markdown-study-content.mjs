import pg from 'pg'

import { resolveImportProfile } from '../lib/import-profile.mjs'
import { loadStudyContentFromMarkdown } from '../lib/study-content-from-markdown.mjs'

const { Client } = pg

const analysisSections = [
  ['whatYouNeedToKnow', 'What you need to know'],
  ['reasoningWalkthrough', 'Reasoning walkthrough'],
  ['optionAnalysis', 'Each option'],
  ['gapCheck', 'Gap check'],
  ['tryItYourself', 'Try it yourself'],
  ['memoryHooks', 'Memory hooks'],
  ['whyThisQuestionIsHard', 'Why this question is hard'],
]

function databaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required, for example postgres://localhost/biobloom_dev')
  }

  return process.env.DATABASE_URL
}

async function insertQuestionChildren(client, question) {
  for (const [index, choice] of question.choices.entries()) {
    await client.query(
      `
        insert into question_choices (question_id, choice_id, label, body, body_markdown, position)
        values ($1, $2, $3, $4, $5, $6)
      `,
      [question.id, choice.id, choice.label, choice.text, choice.markdown, index + 1],
    )
  }

  for (const [index, hint] of question.hints.entries()) {
    await client.query(
      `
        insert into question_hints (question_id, position, title, body)
        values ($1, $2, $3, $4)
      `,
      [question.id, index + 1, hint.title, hint.body],
    )
  }

  for (const [index, [sectionKey, title]] of analysisSections.entries()) {
    const items = question.analysis[sectionKey] ?? []
    if (!items.length) continue

    await client.query(
      `
        insert into question_analysis_sections (question_id, section_key, title, position, items)
        values ($1, $2, $3, $4, $5::jsonb)
      `,
      [question.id, sectionKey, title, index + 1, JSON.stringify(items)],
    )
  }
}

function studyDocumentsForChapter(chapter) {
  if (!chapter.studyGuide) return []

  return [
    chapter.studyGuide.essentials,
    ...chapter.studyGuide.concepts,
    chapter.studyGuide.misconceptions,
  ]
}

async function insertChapterStudyDocuments(client, chapter) {
  for (const document of studyDocumentsForChapter(chapter)) {
    await client.query(
      `
        insert into chapter_study_documents (
          chapter_id,
          document_id,
          kind,
          title,
          summary,
          body_markdown,
          position,
          updated_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, now())
        on conflict (chapter_id, document_id) do update set
          kind = excluded.kind,
          title = excluded.title,
          summary = excluded.summary,
          body_markdown = excluded.body_markdown,
          position = excluded.position,
          updated_at = now()
      `,
      [
        chapter.id,
        document.id,
        document.kind,
        document.title,
        document.summary,
        document.markdown,
        document.position,
      ],
    )
  }
}

const importProfile = resolveImportProfile()
const content = await loadStudyContentFromMarkdown({
  chapterIds: importProfile.chapterIds,
  questionLimitByChapter: importProfile.questionLimitByChapter,
  questionLimitPerChapter: importProfile.questionLimitPerChapter,
})
const client = new Client({ connectionString: databaseUrl() })
await client.connect()

try {
  await client.query('begin')
  const chapterIds = content.chapters.map((chapter) => chapter.id)
  const questionIds = content.questions.map((question) => question.id)

  if (chapterIds.length) {
    await client.query('delete from chapters where not (id = any($1))', [chapterIds])
  }

  for (const chapter of content.chapters) {
    await client.query(
      `
        insert into chapters (id, number, title, focus, updated_at)
        values ($1, $2, $3, $4, now())
        on conflict (id) do update set
          number = excluded.number,
          title = excluded.title,
          focus = excluded.focus,
          updated_at = now()
      `,
      [chapter.id, chapter.number, chapter.title, chapter.focus],
    )
  }

  if (chapterIds.length) {
    await client.query('delete from chapter_study_documents where chapter_id = any($1)', [chapterIds])
  }

  for (const chapter of content.chapters) {
    await insertChapterStudyDocuments(client, chapter)
  }

  if (chapterIds.length) {
    await client.query(
      'delete from questions where chapter_id = any($1) and not (id = any($2))',
      [chapterIds, questionIds],
    )
  }

  if (questionIds.length) {
    await client.query('delete from question_analysis_sections where question_id = any($1)', [questionIds])
    await client.query('delete from question_hints where question_id = any($1)', [questionIds])
    await client.query('delete from question_choices where question_id = any($1)', [questionIds])
  }

  for (const question of content.questions) {
    await client.query(
      `
        insert into questions (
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
          read_more,
          updated_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, now())
        on conflict (id) do update set
          chapter_id = excluded.chapter_id,
          kind = excluded.kind,
          source_order = excluded.source_order,
          title = excluded.title,
          prompt = excluded.prompt,
          prompt_markdown = excluded.prompt_markdown,
          difficulty = excluded.difficulty,
          correct_choice_ids = excluded.correct_choice_ids,
          concept_ids = excluded.concept_ids,
          explanation_plain_words = excluded.explanation_plain_words,
          explanation_core_rule = excluded.explanation_core_rule,
          explanation_answer = excluded.explanation_answer,
          read_more = excluded.read_more,
          updated_at = now()
      `,
      [
        question.id,
        question.chapterId,
        question.kind,
        question.sourceOrder,
        question.title,
        question.prompt,
        question.promptMarkdown,
        question.difficulty,
        question.correctChoiceIds,
        question.conceptIds,
        question.explanation.plainWords,
        question.explanation.coreRule,
        question.explanation.answer,
        question.explanation.readMore,
      ],
    )
    await insertQuestionChildren(client, question)
  }

  await client.query('commit')

  console.log(`Import profile: ${importProfile.profile}`)
  const counts = await client.query(`
    select chapter_id, count(*)::int as count
    from questions
    group by chapter_id
    order by chapter_id
  `)
  console.table(counts.rows)
} catch (error) {
  await client.query('rollback').catch(() => {})
  throw error
} finally {
  await client.end()
}
