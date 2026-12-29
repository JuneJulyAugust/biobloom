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
  const retry = history?.retries.at(-1)
  if (retry !== undefined) return !fullCredit(question, [...retry])
  return attempt.flagged.includes(id) || !fullCredit(question, attempt.answers[id]) ||
    Boolean(history?.transfer.some(index => index !== lesson.transfer[2]))
}

// Rechecks have their own history. Even after a timeout the exam answers and submission date stay fixed.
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
  const passed = previous.transfer.at(-1) === lesson.transfer[2]
  if (typeof choice === 'number') {
    if (passed || (choice !== 0 && choice !== 1)) return attempt
  } else {
    if (!passed) return attempt
    if (question.unscored) {
      if (choice !== 'reviewed' || previous.selfReviewed) return attempt
      return { ...attempt, review: { ...attempt.review, [id]: { ...previous, selfReviewed: true } } }
    }
    if (question.format === 'single' && choice.length !== 1) return attempt
    if (!choice && question.format !== 'true-false') return attempt
    if (choice !== question.choices.filter(option => choice.includes(option.id)).map(option => option.id).join('')) return attempt
  }
  const next = typeof choice === 'number'
    ? { ...previous, transfer: [...previous.transfer, choice] }
    : { ...previous, retries: [...previous.retries, choice] }
  return { ...attempt, review: { ...attempt.review, [id]: next } }
}
