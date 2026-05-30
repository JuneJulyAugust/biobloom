import { describe, expect, it } from 'vitest'

import {
  attemptCounters,
  canReviewQuestion,
  chapterProgressStatus,
  computeQuestionFeedback,
  evaluateAttemptGate,
  resolveEntryPracticeMode,
} from '@/lib/study/attempt-lifecycle'

describe('evaluateAttemptGate', () => {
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

// ── computeQuestionFeedback — exhaustive state coverage ──

describe('computeQuestionFeedback', () => {
  const unlocked = { isWrongPracticeUnlocked: true }
  const locked = { isWrongPracticeUnlocked: false }

  it('returns unsubmitted state when no attempt exists', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: null,
      practiceMode: 'initial',
      ...unlocked,
    })

    expect(fb).toMatchObject({
      heading: 'Not yet',
      isSubmitted: false,
      canTryAgain: false,
      shouldShowFullAnalysis: false,
      isLockedOut: false,
    })
  })

  it('shows Correct with full analysis regardless of attempt number', () => {
    for (const attemptNumber of [1, 2, 3, 4]) {
      expect(
        computeQuestionFeedback({
          latestAttempt: { isCorrect: true, attemptNumber },
          practiceMode: 'initial',
          ...unlocked,
        }),
      ).toMatchObject({
        heading: 'Correct',
        canTryAgain: false,
        canRevealHint: false,
        shouldShowFullAnalysis: true,
        isLockedOut: false,
      })
    }
  })

  it('allows one retry after first wrong attempt (attempt 1 of 2 initial)', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 1 },
      practiceMode: 'initial',
      ...locked,
    })

    expect(fb).toMatchObject({
      heading: 'Not yet',
      canTryAgain: true,
      canRevealHint: true,
      shouldShowFullAnalysis: false,
      isLockedOut: false,
    })
  })

  it('locks with chapter_incomplete after second wrong attempt when chapter not done', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 2 },
      practiceMode: 'initial',
      ...locked,
    })

    expect(fb).toMatchObject({
      heading: 'Marked for review',
      canTryAgain: false,
      isLockedOut: true,
      lockoutReason: 'chapter_incomplete',
      shouldShowFullAnalysis: false,
    })
  })

  it('locks with not_in_review_mode when chapter done but not in review mode', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 2 },
      practiceMode: 'initial',
      ...unlocked,
    })

    expect(fb).toMatchObject({
      heading: 'Marked for review',
      canTryAgain: false,
      isLockedOut: true,
      lockoutReason: 'not_in_review_mode',
      shouldShowFullAnalysis: false,
    })
  })

  it('allows retry when chapter done AND in review mode (attempt 2→3)', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 2 },
      practiceMode: 'review',
      ...unlocked,
    })

    expect(fb).toMatchObject({
      heading: 'Not yet',
      canTryAgain: true,
      canRevealHint: true,
      shouldShowFullAnalysis: false,
      isLockedOut: false,
    })
  })

  it('allows second review retry (attempt 3→4) in review mode', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 3 },
      practiceMode: 'review',
      ...unlocked,
    })

    expect(fb).toMatchObject({
      heading: 'Not yet',
      canTryAgain: true,
      shouldShowFullAnalysis: false,
    })
  })

  it('shows Review complete with full analysis after 4 wrong attempts', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 4 },
      practiceMode: 'review',
      ...unlocked,
    })

    expect(fb).toMatchObject({
      heading: 'Review complete',
      canTryAgain: false,
      shouldShowFullAnalysis: true,
      isLockedOut: false,
    })
  })

  it('shows Review complete after 4 attempts regardless of practiceMode', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 4 },
      practiceMode: 'initial',
      ...locked,
    })

    expect(fb.heading).toBe('Review complete')
    expect(fb.shouldShowFullAnalysis).toBe(true)
  })

  it('provides hints when wrong and not correct (canRevealHint)', () => {
    // Wrong answer, any stage before correct
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: false, attemptNumber: 2 },
      practiceMode: 'initial',
      ...locked,
    })

    expect(fb.canRevealHint).toBe(true)
  })

  it('never provides hints after correct answer', () => {
    const fb = computeQuestionFeedback({
      latestAttempt: { isCorrect: true, attemptNumber: 1 },
      practiceMode: 'initial',
      ...locked,
    })

    expect(fb.canRevealHint).toBe(false)
  })
})

// ── resolveEntryPracticeMode — navigation state transitions ──

describe('resolveEntryPracticeMode', () => {
  it('uses explicit requestedMode when provided', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: null,
        currentPracticeMode: 'initial',
        isWrongPracticeUnlocked: false,
        requestedMode: 'review',
      }),
    ).toBe('review')
  })

  it('stays in review mode when navigating to a reviewable question', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: { isCorrect: false, attemptNumber: 2 },
        currentPracticeMode: 'review',
        isWrongPracticeUnlocked: true,
      }),
    ).toBe('review')
  })

  it('falls back to initial when review-mode question is already correct', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: { isCorrect: true, attemptNumber: 1 },
        currentPracticeMode: 'review',
        isWrongPracticeUnlocked: true,
      }),
    ).toBe('initial')
  })

  it('falls back to initial when review-mode question is exhausted', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: { isCorrect: false, attemptNumber: 4 },
        currentPracticeMode: 'review',
        isWrongPracticeUnlocked: true,
      }),
    ).toBe('initial')
  })

  it('falls back to initial when review not unlocked', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: { isCorrect: false, attemptNumber: 2 },
        currentPracticeMode: 'review',
        isWrongPracticeUnlocked: false,
      }),
    ).toBe('initial')
  })

  it('defaults to initial for unsubmitted questions', () => {
    expect(
      resolveEntryPracticeMode({
        latestAttempt: null,
        currentPracticeMode: 'initial',
        isWrongPracticeUnlocked: true,
      }),
    ).toBe('initial')
  })
})

// ── canReviewQuestion ──

describe('canReviewQuestion', () => {
  it('returns true for wrong, unreviewed question when chapter is complete', () => {
    expect(
      canReviewQuestion({
        latestAttempt: { isCorrect: false, attemptNumber: 2 },
        isWrongPracticeUnlocked: true,
      }),
    ).toBe(true)
  })

  it('returns false when chapter is not complete', () => {
    expect(
      canReviewQuestion({
        latestAttempt: { isCorrect: false, attemptNumber: 2 },
        isWrongPracticeUnlocked: false,
      }),
    ).toBe(false)
  })

  it('returns false for already-correct questions', () => {
    expect(
      canReviewQuestion({
        latestAttempt: { isCorrect: true, attemptNumber: 1 },
        isWrongPracticeUnlocked: true,
      }),
    ).toBe(false)
  })

  it('returns false when all attempts are exhausted', () => {
    expect(
      canReviewQuestion({
        latestAttempt: { isCorrect: false, attemptNumber: 4 },
        isWrongPracticeUnlocked: true,
      }),
    ).toBe(false)
  })

  it('returns false for unsubmitted questions', () => {
    expect(
      canReviewQuestion({
        latestAttempt: null,
        isWrongPracticeUnlocked: true,
      }),
    ).toBe(false)
  })
})

// ── chapterProgressStatus ──

describe('chapterProgressStatus', () => {
  it('returns Not started when no questions submitted', () => {
    expect(
      chapterProgressStatus({
        submittedCount: 0,
        questionCount: 6,
        wrongCount: 0,
        reviewableWrongCount: 0,
      }),
    ).toBe('Not started')
  })

  it('returns In progress when partially submitted', () => {
    expect(
      chapterProgressStatus({
        submittedCount: 3,
        questionCount: 6,
        wrongCount: 1,
        reviewableWrongCount: 1,
      }),
    ).toBe('In progress')
  })

  it('returns Review ready when all submitted with reviewable wrong questions', () => {
    expect(
      chapterProgressStatus({
        submittedCount: 6,
        questionCount: 6,
        wrongCount: 2,
        reviewableWrongCount: 2,
      }),
    ).toBe('Review ready')
  })

  it('returns Review done when all submitted and wrong questions are exhausted', () => {
    expect(
      chapterProgressStatus({
        submittedCount: 6,
        questionCount: 6,
        wrongCount: 2,
        reviewableWrongCount: 0,
      }),
    ).toBe('Review done')
  })

  it('returns All correct when all submitted and no wrong answers', () => {
    expect(
      chapterProgressStatus({
        submittedCount: 6,
        questionCount: 6,
        wrongCount: 0,
        reviewableWrongCount: 0,
      }),
    ).toBe('All correct')
  })
})
