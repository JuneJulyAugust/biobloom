import pg from 'pg'

import { evaluateAttemptGate, type AttemptPhase } from './attempt-policy'
import type { QuestionAttempt } from './types'

const { Client } = pg

type AttemptRow = {
  id: number
  question_id: string
  selected_choice_ids: string[]
  is_correct: boolean
  submitted_at: string | Date
}

type AttemptHistoryRow = {
  attempt_count: number
  latest_is_correct: boolean | null
}

type ChapterSubmissionRow = {
  question_count: number
  submitted_count: number
}

export type SubmitQuestionAttemptInput = {
  practiceMode: AttemptPhase
  questionId: string
  selectedChoiceIds: string[]
  studentId: string
}

export type StudyResetScope = 'all' | 'questions' | 'study'

export type StudyResetRequest =
  | { scope: StudyResetScope }
  | { scope: 'chapter'; chapterId: string }

export class AttemptSubmissionError extends Error {
  constructor(
    message: string,
    readonly reason:
      | 'already_correct'
      | 'review_locked'
      | 'review_exhausted'
      | 'review_mode_required',
  ) {
    super(message)
  }
}

export function isCorrectChoiceSet(selectedChoiceIds: string[], correctChoiceIds: string[]) {
  if (selectedChoiceIds.length !== correctChoiceIds.length) return false

  const correctChoices = new Set(correctChoiceIds)
  return selectedChoiceIds.every((choiceId) => correctChoices.has(choiceId))
}

export async function submitQuestionAttempt(
  databaseUrl: string,
  input: SubmitQuestionAttemptInput,
): Promise<QuestionAttempt> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    await client.query('begin')
    const question = await client.query<{ chapter_id: string; correct_choice_ids: string[] }>(
      'select chapter_id, correct_choice_ids from questions where id = $1 for update',
      [input.questionId],
    )
    if (!question.rowCount) {
      throw new Error(`Unknown question: ${input.questionId}`)
    }
    const attemptHistory = await client.query<AttemptHistoryRow>(
      `
        select
          count(*)::int as attempt_count,
          (array_agg(is_correct order by submitted_at desc, id desc))[1] as latest_is_correct
        from question_attempts
        where student_id = $1 and question_id = $2
      `,
      [input.studentId, input.questionId],
    )
    const chapterSubmissions = await client.query<ChapterSubmissionRow>(
      `
        select
          count(distinct q.id)::int as question_count,
          count(distinct a.question_id)::int as submitted_count
        from questions q
        left join question_attempts a
          on a.question_id = q.id and a.student_id = $1
        where q.chapter_id = $2
      `,
      [input.studentId, question.rows[0].chapter_id],
    )
    const gate = evaluateAttemptGate({
      chapterQuestionCount: chapterSubmissions.rows[0].question_count,
      chapterSubmittedCount: chapterSubmissions.rows[0].submitted_count,
      latestIsCorrect: attemptHistory.rows[0].latest_is_correct ?? false,
      requestedPhase: input.practiceMode,
      totalAttempts: attemptHistory.rows[0].attempt_count,
    })

    if (!gate.allowed) {
      throw new AttemptSubmissionError(attemptGateMessage(gate.reason), gate.reason)
    }

    const isCorrect = isCorrectChoiceSet(
      input.selectedChoiceIds,
      question.rows[0].correct_choice_ids,
    )
    const inserted = await client.query<AttemptRow & { attempt_number: number }>(
      `
        insert into question_attempts (
          student_id,
          question_id,
          selected_choice_ids,
          is_correct,
          attempt_number
        )
        values ($1, $2, $3, $4, $5)
        returning id::int, question_id, selected_choice_ids, is_correct, submitted_at, attempt_number
      `,
      [input.studentId, input.questionId, input.selectedChoiceIds, isCorrect, gate.nextAttemptNumber],
    )

    const attempt = attemptFromRow(inserted.rows[0])
    await client.query('commit')
    return attempt
  } catch (error) {
    await Promise.resolve(client.query('rollback')).catch(() => {})
    throw error
  } finally {
    await client.end()
  }
}

export async function clearStudyDatabase(databaseUrl: string) {
  await clearStudyDatabaseScope(databaseUrl, 'all')
}

export async function clearChapterAnswers(databaseUrl: string, chapterId: string) {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    await client.query(
      `
        delete from question_attempts a
        using questions q
        where a.question_id = q.id and q.chapter_id = $1
      `,
      [chapterId],
    )
  } finally {
    await client.end()
  }
}

export async function clearStudyDatabaseScope(databaseUrl: string, scope: StudyResetScope) {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    if (scope === 'study') {
      await client.query('truncate table question_attempts restart identity cascade')
      return
    }

    await client.query(contentResetSql())
  } finally {
    await client.end()
  }
}

function contentResetSql() {
  return `
    truncate table
      question_attempts,
      question_analysis_sections,
      question_hints,
      question_choices,
      questions,
      chapters
    restart identity cascade
  `
}

function attemptFromRow(row: AttemptRow & { attempt_number: number }): QuestionAttempt {
  return {
    id: row.id,
    questionId: row.question_id,
    selectedChoiceIds: row.selected_choice_ids,
    isCorrect: row.is_correct,
    submittedAt: row.submitted_at instanceof Date ? row.submitted_at.toISOString() : row.submitted_at,
    attemptNumber: row.attempt_number,
  }
}

function attemptGateMessage(reason: AttemptSubmissionError['reason']) {
  if (reason === 'already_correct') return 'This question is already correct.'
  if (reason === 'review_locked') return 'Submit all chapter questions before wrong-question review.'
  if (reason === 'review_mode_required') {
    return 'Open wrong-question review before using review attempts.'
  }
  return 'This question has used all four attempts.'
}
