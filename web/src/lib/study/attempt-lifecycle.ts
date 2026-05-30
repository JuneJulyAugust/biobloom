export const INITIAL_ATTEMPT_LIMIT = 2
export const REVIEW_ATTEMPT_LIMIT = 2
export const TOTAL_ATTEMPT_LIMIT = INITIAL_ATTEMPT_LIMIT + REVIEW_ATTEMPT_LIMIT

export type AttemptPhase = 'initial' | 'review'

// ── Attempt gate (server-side submission validation) ──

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

// ── Attempt counters ──

export function attemptCounters(totalAttempts: number) {
  return {
    initialTries: Math.min(totalAttempts, INITIAL_ATTEMPT_LIMIT),
    reviewTries: Math.min(
      Math.max(totalAttempts - INITIAL_ATTEMPT_LIMIT, 0),
      REVIEW_ATTEMPT_LIMIT,
    ),
  }
}

// ── UI feedback state (single source of truth for question display) ──

export type QuestionFeedbackInput = {
  /** null if the question has never been submitted */
  latestAttempt: { isCorrect: boolean; attemptNumber: number } | null
  /** Current practice mode in the UI */
  practiceMode: AttemptPhase
  /** Whether the chapter is fully submitted (unlocks wrong-question review) */
  isWrongPracticeUnlocked: boolean
}

export type QuestionFeedback = {
  /** Banner heading shown above the answer panel */
  heading: 'Correct' | 'Not yet' | 'Marked for review' | 'Review complete'
  /** Can the student click "Try again" to start a new attempt? */
  canTryAgain: boolean
  /** Can the student reveal another hint? (hints are available until correct) */
  canRevealHint: boolean
  /** Is there a submitted attempt? (choices are disabled, analysis is shown) */
  isSubmitted: boolean
  /** Should full analysis (all sections + correct answer) be shown? */
  shouldShowFullAnalysis: boolean
  /** Is the student locked out from further attempts right now? */
  isLockedOut: boolean
  /** Why the student is locked out, for the status message */
  lockoutReason: 'chapter_incomplete' | 'not_in_review_mode' | null
}

export function computeQuestionFeedback(input: QuestionFeedbackInput): QuestionFeedback {
  const { latestAttempt, practiceMode, isWrongPracticeUnlocked } = input

  // No attempt submitted yet
  if (!latestAttempt) {
    return {
      heading: 'Not yet',
      canTryAgain: false,
      canRevealHint: false,
      isSubmitted: false,
      shouldShowFullAnalysis: false,
      isLockedOut: false,
      lockoutReason: null,
    }
  }

  const { isCorrect, attemptNumber } = latestAttempt

  // Correct — regardless of attempt count or mode
  if (isCorrect) {
    return {
      heading: 'Correct',
      canTryAgain: false,
      canRevealHint: false,
      isSubmitted: true,
      shouldShowFullAnalysis: true,
      isLockedOut: false,
      lockoutReason: null,
    }
  }

  // Wrong, still has initial tries left (attempt 1, still < 2)
  if (attemptNumber < INITIAL_ATTEMPT_LIMIT) {
    return {
      heading: 'Not yet',
      canTryAgain: true,
      canRevealHint: true,
      isSubmitted: true,
      shouldShowFullAnalysis: false,
      isLockedOut: false,
      lockoutReason: null,
    }
  }

  // Wrong, exhausted all 4 attempts
  if (attemptNumber >= TOTAL_ATTEMPT_LIMIT) {
    return {
      heading: 'Review complete',
      canTryAgain: false,
      canRevealHint: false,
      isSubmitted: true,
      shouldShowFullAnalysis: true,
      isLockedOut: false,
      lockoutReason: null,
    }
  }

  // Wrong, initial tries exhausted (attemptNumber >= 2), review tries remain (attemptNumber < 4)
  // The outcome depends on whether review is unlocked and which mode we're in

  // Chapter not complete → locked, must finish chapter first
  if (!isWrongPracticeUnlocked) {
    return {
      heading: 'Marked for review',
      canTryAgain: false,
      canRevealHint: true,
      isSubmitted: true,
      shouldShowFullAnalysis: false,
      isLockedOut: true,
      lockoutReason: 'chapter_incomplete',
    }
  }

  // Chapter complete, but not in review mode → locked, must enter review mode
  if (practiceMode !== 'review') {
    return {
      heading: 'Marked for review',
      canTryAgain: false,
      canRevealHint: true,
      isSubmitted: true,
      shouldShowFullAnalysis: false,
      isLockedOut: true,
      lockoutReason: 'not_in_review_mode',
    }
  }

  // Chapter complete AND in review mode → can try again (review attempts available)
  return {
    heading: 'Not yet',
    canTryAgain: true,
    canRevealHint: true,
    isSubmitted: true,
    shouldShowFullAnalysis: false,
    isLockedOut: false,
    lockoutReason: null,
  }
}

// ── Navigation helper: resolve practice mode when entering a question ──

export type EntryModeInput = {
  latestAttempt: { isCorrect: boolean; attemptNumber: number } | null
  currentPracticeMode: AttemptPhase
  isWrongPracticeUnlocked: boolean
  /** Explicit mode requested by the caller (e.g. from summary table) */
  requestedMode?: AttemptPhase
}

export function resolveEntryPracticeMode(input: EntryModeInput): AttemptPhase {
  if (input.requestedMode) return input.requestedMode

  // If currently in review mode and the question still needs review, stay in review
  if (input.currentPracticeMode === 'review' && canReviewQuestion(input)) {
    return 'review'
  }

  return 'initial'
}

export function canReviewQuestion(input: {
  latestAttempt: { isCorrect: boolean; attemptNumber: number } | null
  isWrongPracticeUnlocked: boolean
}): boolean {
  const { latestAttempt, isWrongPracticeUnlocked } = input

  return (
    isWrongPracticeUnlocked &&
    latestAttempt !== null &&
    !latestAttempt.isCorrect &&
    latestAttempt.attemptNumber < TOTAL_ATTEMPT_LIMIT
  )
}

// ── Chapter-level helpers ──

export function chapterProgressStatus(input: {
  submittedCount: number
  questionCount: number
  wrongCount: number
  reviewableWrongCount: number
}): string {
  if (input.submittedCount === 0) return 'Not started'
  if (input.submittedCount < input.questionCount) return 'In progress'
  if (input.reviewableWrongCount > 0) return 'Review ready'
  if (input.wrongCount > 0) return 'Review done'
  return 'All correct'
}
