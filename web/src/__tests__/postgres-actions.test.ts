import { afterEach, describe, expect, it, vi } from 'vitest'

const postgres = vi.hoisted(() => {
  const client = {
    connect: vi.fn(),
    end: vi.fn(),
    query: vi.fn(),
  }
  const Client = vi.fn(function MockClient() {
    return client
  })

  return { Client, client }
})

vi.mock('pg', () => ({
  default: {
    Client: postgres.Client,
  },
}))

afterEach(() => {
  postgres.Client.mockClear()
  postgres.client.connect.mockReset()
  postgres.client.end.mockReset()
  postgres.client.query.mockReset()
})

describe('PostgreSQL attempt actions', () => {
  it('submits a gated correct attempt and closes the database client', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a', 'c'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 1, latest_is_correct: false }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 6 }],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 42,
            is_correct: true,
            question_id: 'ch05-AQ001',
            selected_choice_ids: ['c', 'a'],
            submitted_at: new Date('2026-05-29T15:00:00.000Z'),
            attempt_number: 2,
          },
        ],
      })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')
    const attempt = await submitQuestionAttempt('postgres://localhost/biobloom_dev', {
      practiceMode: 'initial',
      questionId: 'ch05-AQ001',
      selectedChoiceIds: ['c', 'a'],
      studentId: 'student-demo',
    })

    expect(postgres.Client).toHaveBeenCalledWith({
      connectionString: 'postgres://localhost/biobloom_dev',
    })
    expect(postgres.client.connect).toHaveBeenCalledTimes(1)
    expect(postgres.client.query).toHaveBeenCalledTimes(6)
    expect(postgres.client.query.mock.calls[0][0]).toBe('begin')
    expect(postgres.client.query.mock.calls[4][1]).toEqual([
      'student-demo',
      'ch05-AQ001',
      ['c', 'a'],
      true,
      2,
    ])
    expect(postgres.client.query.mock.calls[5][0]).toBe('commit')
    expect(attempt).toEqual({
      attemptNumber: 2,
      id: 42,
      isCorrect: true,
      questionId: 'ch05-AQ001',
      selectedChoiceIds: ['c', 'a'],
      submittedAt: '2026-05-29T15:00:00.000Z',
    })
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('submits a first attempt with null attempt history and string timestamps', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 0, latest_is_correct: null }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 0 }],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 43,
            is_correct: false,
            question_id: 'ch05-AQ001',
            selected_choice_ids: ['b'],
            submitted_at: '2026-05-29T15:05:00.000Z',
            attempt_number: 1,
          },
        ],
      })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')
    const attempt = await submitQuestionAttempt('postgres://localhost/biobloom_dev', {
      practiceMode: 'initial',
      questionId: 'ch05-AQ001',
      selectedChoiceIds: ['b'],
      studentId: 'student-demo',
    })

    expect(attempt).toMatchObject({
      attemptNumber: 1,
      isCorrect: false,
      submittedAt: '2026-05-29T15:05:00.000Z',
    })
  })

  it('fails unknown questions before recording an attempt and still closes the client', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')

    await expect(
      submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'initial',
        questionId: 'missing-question',
        selectedChoiceIds: ['a'],
        studentId: 'student-demo',
      }),
    ).rejects.toThrow('Unknown question: missing-question')

    expect(postgres.client.query).toHaveBeenCalledTimes(3)
    expect(postgres.client.query.mock.calls[2][0]).toBe('rollback')
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('continues after a rollback failure when the query has already failed', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockRejectedValueOnce(new Error('rollback failed'))

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')

    await expect(
      submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'initial',
        questionId: 'missing-question',
        selectedChoiceIds: ['a'],
        studentId: 'student-demo',
      }),
    ).rejects.toThrow('Unknown question: missing-question')

    expect(postgres.client.query.mock.calls[2][0]).toBe('rollback')
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('rejects wrong-question review before the full chapter has been submitted', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 2, latest_is_correct: false }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 5 }],
      })

    const { AttemptSubmissionError, submitQuestionAttempt } = await import(
      '@/lib/study/postgres-actions'
    )

    let rejection: unknown
    try {
      await submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'review',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['b'],
        studentId: 'student-demo',
      })
    } catch (error) {
      rejection = error
    }
    expect(rejection).toBeInstanceOf(AttemptSubmissionError)
    expect(rejection).toMatchObject({
      message: 'Submit all chapter questions before wrong-question review.',
      reason: 'review_locked',
    })
    expect(postgres.client.query).toHaveBeenCalledTimes(5)
    expect(postgres.client.query.mock.calls[4][0]).toBe('rollback')
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('rejects review attempts unless the client is in wrong-question review mode', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 2, latest_is_correct: false }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 6 }],
      })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')

    await expect(
      submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'initial',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['b'],
        studentId: 'student-demo',
      }),
    ).rejects.toMatchObject({
      message: 'Open wrong-question review before using review attempts.',
      reason: 'review_mode_required',
    })
    expect(postgres.client.query).toHaveBeenCalledTimes(5)
    expect(postgres.client.query.mock.calls[4][0]).toBe('rollback')
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('rejects additional attempts after a question is already correct', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 1, latest_is_correct: true }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 6 }],
      })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')

    await expect(
      submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'initial',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['a'],
        studentId: 'student-demo',
      }),
    ).rejects.toMatchObject({
      message: 'This question is already correct.',
      reason: 'already_correct',
    })
    expect(postgres.client.query).toHaveBeenCalledTimes(5)
    expect(postgres.client.query.mock.calls[4][0]).toBe('rollback')
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('rejects attempts after all four tries are used', async () => {
    postgres.client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ chapter_id: 'ch05', correct_choice_ids: ['a'] }],
      })
      .mockResolvedValueOnce({
        rows: [{ attempt_count: 4, latest_is_correct: false }],
      })
      .mockResolvedValueOnce({
        rows: [{ question_count: 6, submitted_count: 6 }],
      })

    const { submitQuestionAttempt } = await import('@/lib/study/postgres-actions')

    await expect(
      submitQuestionAttempt('postgres://localhost/biobloom_dev', {
        practiceMode: 'review',
        questionId: 'ch05-AQ001',
        selectedChoiceIds: ['b'],
        studentId: 'student-demo',
      }),
    ).rejects.toMatchObject({
      message: 'This question has used all four attempts.',
      reason: 'review_exhausted',
    })
    expect(postgres.client.query.mock.calls.at(-1)?.[0]).toBe('rollback')
  })

  it('clears only study attempts when requested', async () => {
    const { clearStudyDatabaseScope } = await import('@/lib/study/postgres-actions')

    await clearStudyDatabaseScope('postgres://localhost/biobloom_dev', 'study')

    expect(postgres.client.query).toHaveBeenCalledWith(
      'truncate table question_attempts restart identity cascade',
    )
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('deletes chapter attempts through the question relationship with a bound chapter ID', async () => {
    const { clearChapterAnswers } = await import('@/lib/study/postgres-actions')
    const chapterId = "ch15' OR true --"

    await clearChapterAnswers('postgres://localhost/biobloom_dev', chapterId)

    expect(postgres.client.query).toHaveBeenCalledTimes(1)
    const [sql, parameters] = postgres.client.query.mock.calls[0]
    expect(sql).toContain('delete from question_attempts a')
    expect(sql).toContain('using questions q')
    expect(sql).toContain('where a.question_id = q.id and q.chapter_id = $1')
    expect(sql).not.toContain(chapterId)
    expect(parameters).toEqual([chapterId])
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('reports chapter reset failures and closes the client', async () => {
    const { clearChapterAnswers } = await import('@/lib/study/postgres-actions')
    postgres.client.query.mockRejectedValue(new Error('delete failed'))

    await expect(clearChapterAnswers('postgres://localhost/biobloom_dev', 'ch15'))
      .rejects.toThrow('delete failed')

    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('clears questions and study content for question or all reset scopes', async () => {
    const { clearStudyDatabase, clearStudyDatabaseScope } = await import('@/lib/study/postgres-actions')

    await clearStudyDatabaseScope('postgres://localhost/biobloom_dev', 'questions')
    await clearStudyDatabase('postgres://localhost/biobloom_dev')

    expect(postgres.client.query).toHaveBeenCalledTimes(2)
    expect(postgres.client.query.mock.calls[0][0]).toContain('question_analysis_sections')
    expect(postgres.client.query.mock.calls[0][0]).not.toContain('schema_migrations')
    expect(postgres.client.query.mock.calls[1][0]).toContain('chapters')
    expect(postgres.client.query.mock.calls[1][0]).not.toContain('schema_migrations')
    expect(postgres.client.end).toHaveBeenCalledTimes(2)
  })
})
