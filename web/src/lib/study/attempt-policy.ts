// Re-exported from attempt-lifecycle.ts — single source of truth for attempt rules.
export {
  INITIAL_ATTEMPT_LIMIT,
  REVIEW_ATTEMPT_LIMIT,
  TOTAL_ATTEMPT_LIMIT,
  attemptCounters,
  canReviewQuestion,
  chapterProgressStatus,
  computeQuestionFeedback,
  evaluateAttemptGate,
  resolveEntryPracticeMode,
} from './attempt-lifecycle'
export type {
  AttemptGate,
  AttemptGateInput,
  AttemptPhase,
  EntryModeInput,
  QuestionFeedback,
  QuestionFeedbackInput,
} from './attempt-lifecycle'
