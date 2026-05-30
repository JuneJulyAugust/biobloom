export const INITIAL_ATTEMPT_LIMIT = 2
export const REVIEW_ATTEMPT_LIMIT = 2
export const TOTAL_ATTEMPT_LIMIT = INITIAL_ATTEMPT_LIMIT + REVIEW_ATTEMPT_LIMIT

export type AttemptPhase = 'initial' | 'review'

export type AttemptGateInput = {
  chapterQuestionCount: number
  chapterSubmittedCount: number
  latestIsCorrect: boolean
  requestedPhase: AttemptPhase
  totalAttempts: number
}

export type AttemptGate =
  | {
      allowed: true
      nextAttemptNumber: number
      phase: AttemptPhase
      phaseAttemptNumber: number
    }
  | {
      allowed: false
      reason: 'already_correct' | 'review_locked' | 'review_exhausted' | 'review_mode_required'
    }

export function evaluateAttemptGate(input: AttemptGateInput): AttemptGate {
  if (input.latestIsCorrect) {
    return { allowed: false, reason: 'already_correct' }
  }

  if (input.totalAttempts >= TOTAL_ATTEMPT_LIMIT) {
    return { allowed: false, reason: 'review_exhausted' }
  }

  if (input.totalAttempts < INITIAL_ATTEMPT_LIMIT) {
    return {
      allowed: true,
      nextAttemptNumber: input.totalAttempts + 1,
      phase: 'initial',
      phaseAttemptNumber: input.totalAttempts + 1,
    }
  }

  if (input.chapterSubmittedCount < input.chapterQuestionCount) {
    return { allowed: false, reason: 'review_locked' }
  }

  if (input.requestedPhase !== 'review') {
    return { allowed: false, reason: 'review_mode_required' }
  }

  return {
    allowed: true,
    nextAttemptNumber: input.totalAttempts + 1,
    phase: 'review',
    phaseAttemptNumber: input.totalAttempts - INITIAL_ATTEMPT_LIMIT + 1,
  }
}

export function attemptCounters(totalAttempts: number) {
  return {
    initialTries: Math.min(totalAttempts, INITIAL_ATTEMPT_LIMIT),
    reviewTries: Math.min(
      Math.max(totalAttempts - INITIAL_ATTEMPT_LIMIT, 0),
      REVIEW_ATTEMPT_LIMIT,
    ),
  }
}
