import { decemberRetestMinutes, isMockFinished, mockQuestionPoints, type MockAttempt, type MockQuestion } from './open-mock'

export function fullCredit(question: MockQuestion, answer: string[] | undefined) {
  return mockQuestionPoints(question, answer) === (question.points ?? 1)
}

export function needsReview(question: MockQuestion, attempt: MockAttempt) {
  const { id } = question
  const lesson = question.lesson
  const history = attempt.review?.[id]
  if (history?.reflection) return false
  if (!lesson) return !question.unscored && (question.newForClass || !fullCredit(question, attempt.answers[id]))
  if (question.unscored) return !history?.selfReviewed
  // Preserve completion from earlier versions without accepting new retries.
  const retry = history?.retries.at(-1)
  if (retry !== undefined) return !fullCredit(question, [...retry])
  return attempt.flagged.includes(id) || !fullCredit(question, attempt.answers[id]) ||
    Boolean(history?.transfer.some(index => index !== lesson.transfer[2]))
}

// Only reflection and a single optional follow-up can be recorded after the exam.
export function recordMockReview(attempt: MockAttempt, question: MockQuestion, choice: string | number, now: number): MockAttempt {
  const { id } = question
  const lesson = question.lesson
  if (!isMockFinished(attempt, now, question.retest ? decemberRetestMinutes : lesson?.minutes)) return attempt
  const previous = attempt.review?.[id] ?? { transfer: [], retries: [] }
  if (choice === 'got-it' || choice === 'ask') {
    if (previous.reflection === choice) return attempt
    return { ...attempt, review: { ...attempt.review, [id]: { ...previous, reflection: choice } } }
  }
  if (!lesson) return attempt
  if (choice === 'reviewed' && question.unscored && previous.transfer.length && !previous.selfReviewed) {
    return { ...attempt, review: { ...attempt.review, [id]: { ...previous, selfReviewed: true } } }
  }
  if (previous.transfer.length || (choice !== 0 && choice !== 1)) return attempt
  return { ...attempt, review: { ...attempt.review, [id]: { ...previous, transfer: [choice] } } }
}
