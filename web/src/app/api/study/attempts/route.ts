import { AttemptSubmissionError, submitQuestionAttempt } from '@/lib/study/postgres-actions'

export async function POST(request: Request) {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !process.env.DATABASE_URL) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  if (!isSubmitBody(body)) {
    return Response.json({ error: 'Invalid attempt payload.' }, { status: 400 })
  }

  try {
    const attempt = await submitQuestionAttempt(process.env.DATABASE_URL, body)
    return Response.json(attempt)
  } catch (error) {
    if (error instanceof AttemptSubmissionError) {
      return Response.json({ error: error.message, reason: error.reason }, { status: 409 })
    }

    throw error
  }
}

function isSubmitBody(value: unknown): value is {
  practiceMode: 'initial' | 'review'
  questionId: string
  selectedChoiceIds: string[]
  studentId: string
} {
  if (!value || typeof value !== 'object') return false

  const body = value as Record<string, unknown>
  return (
    typeof body.questionId === 'string' &&
    (body.practiceMode === 'initial' || body.practiceMode === 'review') &&
    typeof body.studentId === 'string' &&
    Array.isArray(body.selectedChoiceIds) &&
    body.selectedChoiceIds.length > 0 &&
    new Set(body.selectedChoiceIds).size === body.selectedChoiceIds.length &&
    body.selectedChoiceIds.every((choiceId) => typeof choiceId === 'string')
  )
}
