import { afterEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/api/study/attempts/route'

const attemptActions = vi.hoisted(() => {
  class AttemptSubmissionError extends Error {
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

  return {
    AttemptSubmissionError,
    submitQuestionAttempt: vi.fn(),
  }
})

vi.mock('@/lib/study/postgres-actions', () => attemptActions)

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
  attemptActions.submitQuestionAttempt.mockReset()
})

describe('study attempts route', () => {
  it('rejects attempts when PostgreSQL is not configured', async () => {
    delete process.env.BIOBLOOM_DATA_SOURCE
    delete process.env.DATABASE_URL

    const response = await POST(
      jsonRequest({
        practiceMode: 'initial',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['a'],
        studentId: 'student-demo',
      }),
    )

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      error: 'PostgreSQL data source is not configured.',
    })
    expect(attemptActions.submitQuestionAttempt).not.toHaveBeenCalled()
  })

  it('rejects malformed JSON and empty choice submissions before touching the database', async () => {
    configurePostgres()

    const malformedResponse = await POST(
      new Request('http://localhost/api/study/attempts', {
        body: '{',
        method: 'POST',
      }),
    )
    const emptyChoicesResponse = await POST(
      jsonRequest({
        practiceMode: 'initial',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: [],
        studentId: 'student-demo',
      }),
    )
    const missingPracticeModeResponse = await POST(
      jsonRequest({
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['a'],
        studentId: 'student-demo',
      }),
    )

    expect(malformedResponse.status).toBe(400)
    expect(emptyChoicesResponse.status).toBe(400)
    expect(missingPracticeModeResponse.status).toBe(400)
    await expect(malformedResponse.json()).resolves.toEqual({ error: 'Invalid attempt payload.' })
    await expect(emptyChoicesResponse.json()).resolves.toEqual({ error: 'Invalid attempt payload.' })
    await expect(missingPracticeModeResponse.json()).resolves.toEqual({
      error: 'Invalid attempt payload.',
    })
    expect(attemptActions.submitQuestionAttempt).not.toHaveBeenCalled()
  })

  it('maps attempt policy conflicts to a 409 response', async () => {
    configurePostgres()
    attemptActions.submitQuestionAttempt.mockRejectedValue(
      new attemptActions.AttemptSubmissionError(
        'Submit all chapter questions before wrong-question review.',
        'review_locked',
      ),
    )

    const response = await POST(
      jsonRequest({
        practiceMode: 'review',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['b'],
        studentId: 'student-demo',
      }),
    )

    expect(response.status).toBe(409)
    await expect(response.json()).resolves.toEqual({
      error: 'Submit all chapter questions before wrong-question review.',
      reason: 'review_locked',
    })
  })

  it('rethrows unexpected attempt service errors', async () => {
    configurePostgres()
    attemptActions.submitQuestionAttempt.mockRejectedValue(new Error('database offline'))

    await expect(
      POST(
        jsonRequest({
          practiceMode: 'initial',
          questionId: 'ch05-AQ001',
          selectedChoiceIds: ['b'],
          studentId: 'student-demo',
        }),
      ),
    ).rejects.toThrow('database offline')
  })

  it('passes valid attempt payloads to the submission service', async () => {
    configurePostgres()
    attemptActions.submitQuestionAttempt.mockResolvedValue({
      attemptNumber: 1,
      id: 11,
      isCorrect: true,
      questionId: 'ch05-AQ001',
      selectedChoiceIds: ['c'],
      submittedAt: '2026-05-29T12:00:00.000Z',
    })

    const response = await POST(
      jsonRequest({
        practiceMode: 'initial',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['c'],
        studentId: 'student-demo',
      }),
    )

    expect(response.status).toBe(200)
    expect(attemptActions.submitQuestionAttempt).toHaveBeenCalledWith('postgres://localhost/biobloom_test', {
      practiceMode: 'initial',
      questionId: 'ch05-AQ001',
      selectedChoiceIds: ['c'],
      studentId: 'student-demo',
    })
    await expect(response.json()).resolves.toMatchObject({
      attemptNumber: 1,
      id: 11,
      isCorrect: true,
    })
  })
})

function configurePostgres() {
  process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
  process.env.DATABASE_URL = 'postgres://localhost/biobloom_test'
}

function jsonRequest(body: unknown) {
  return new Request('http://localhost/api/study/attempts', {
    body: JSON.stringify(body),
    method: 'POST',
  })
}
