import { describe, expect, it } from 'vitest'

import { attemptCounters, evaluateAttemptGate } from '@/lib/study/attempt-policy'

describe('attempt policy', () => {
  it('allows a second initial try before the chapter is complete', () => {
    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 1,
        latestIsCorrect: false,
        requestedPhase: 'initial',
        totalAttempts: 1,
      }),
    ).toMatchObject({
      allowed: true,
      nextAttemptNumber: 2,
      phase: 'initial',
      phaseAttemptNumber: 2,
    })
  })

  it('locks review attempts until every chapter question is submitted', () => {
    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 5,
        latestIsCorrect: false,
        requestedPhase: 'review',
        totalAttempts: 2,
      }),
    ).toMatchObject({
      allowed: false,
      reason: 'review_locked',
    })
  })

  it('requires the explicit review mode before spending review attempts', () => {
    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 6,
        latestIsCorrect: false,
        requestedPhase: 'initial',
        totalAttempts: 2,
      }),
    ).toMatchObject({
      allowed: false,
      reason: 'review_mode_required',
    })
  })

  it('allows two review attempts after the chapter is complete', () => {
    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 6,
        latestIsCorrect: false,
        requestedPhase: 'review',
        totalAttempts: 2,
      }),
    ).toMatchObject({
      allowed: true,
      nextAttemptNumber: 3,
      phase: 'review',
      phaseAttemptNumber: 1,
    })

    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 6,
        latestIsCorrect: false,
        requestedPhase: 'review',
        totalAttempts: 3,
      }),
    ).toMatchObject({
      allowed: true,
      nextAttemptNumber: 4,
      phase: 'review',
      phaseAttemptNumber: 2,
    })
  })

  it('rejects attempts after a correct answer or four total tries', () => {
    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 6,
        latestIsCorrect: true,
        requestedPhase: 'initial',
        totalAttempts: 1,
      }),
    ).toMatchObject({
      allowed: false,
      reason: 'already_correct',
    })

    expect(
      evaluateAttemptGate({
        chapterQuestionCount: 6,
        chapterSubmittedCount: 6,
        latestIsCorrect: false,
        requestedPhase: 'review',
        totalAttempts: 4,
      }),
    ).toMatchObject({
      allowed: false,
      reason: 'review_exhausted',
    })
  })

  it('splits total attempts into initial and review counters', () => {
    expect(attemptCounters(0)).toEqual({ initialTries: 0, reviewTries: 0 })
    expect(attemptCounters(2)).toEqual({ initialTries: 2, reviewTries: 0 })
    expect(attemptCounters(4)).toEqual({ initialTries: 2, reviewTries: 2 })
  })
})
