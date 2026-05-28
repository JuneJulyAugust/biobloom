import pg from 'pg'

import type { QuestionAttempt } from './types'

const { Client } = pg

type AttemptRow = {
  id: number
  question_id: string
  selected_choice_ids: string[]
  is_correct: boolean
  submitted_at: string | Date
}

export type SubmitQuestionAttemptInput = {
  questionId: string
  selectedChoiceIds: string[]
  studentId: string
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
    const question = await client.query<{ correct_choice_ids: string[] }>(
      'select correct_choice_ids from questions where id = $1',
      [input.questionId],
    )
    if (!question.rowCount) {
      throw new Error(`Unknown question: ${input.questionId}`)
    }

    const isCorrect = isCorrectChoiceSet(
      input.selectedChoiceIds,
      question.rows[0].correct_choice_ids,
    )
    const inserted = await client.query<AttemptRow>(
      `
        insert into question_attempts (
          student_id,
          question_id,
          selected_choice_ids,
          is_correct
        )
        values ($1, $2, $3, $4)
        returning id::int, question_id, selected_choice_ids, is_correct, submitted_at
      `,
      [input.studentId, input.questionId, input.selectedChoiceIds, isCorrect],
    )

    return attemptFromRow(inserted.rows[0])
  } finally {
    await client.end()
  }
}

export async function clearStudyDatabase(databaseUrl: string) {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    await client.query(`
      truncate table
        question_attempts,
        question_analysis_sections,
        question_hints,
        question_choices,
        questions,
        chapters
      restart identity cascade
    `)
  } finally {
    await client.end()
  }
}

function attemptFromRow(row: AttemptRow): QuestionAttempt {
  return {
    id: row.id,
    questionId: row.question_id,
    selectedChoiceIds: row.selected_choice_ids,
    isCorrect: row.is_correct,
    submittedAt: row.submitted_at instanceof Date ? row.submitted_at.toISOString() : row.submitted_at,
  }
}
