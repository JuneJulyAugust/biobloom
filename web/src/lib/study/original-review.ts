import { isMockFinished, mockQuestionPoints, type MockAttempt, type MockQuestion } from './open-mock'

export function needsReview(question: MockQuestion, attempt: MockAttempt) {
  const { id, lesson } = question
  if (!lesson) return !question.unscored && mockQuestionPoints(question, attempt.answers[id]) !== (question.points ?? 1)
  const history = attempt.review?.[id]
  const retry = history?.retries.at(-1)
  if (retry) return retry !== question.correctChoiceIds[0]
  return attempt.flagged.includes(id) || attempt.answers[id]?.[0] !== question.correctChoiceIds[0] ||
    Boolean(history?.transfer.some(index => index !== lesson.transfer[2]))
}

// Rechecks have their own history. Even after a timeout the exam answers and submission date stay fixed.
export function recordOriginalReview(attempt: MockAttempt, question: MockQuestion, choice: string | number, now: number) {
  const { id, lesson } = question
  if (!lesson || !isMockFinished(attempt, now)) return attempt
  const previous = attempt.review?.[id] ?? { transfer: [], retries: [] }
  const passed = previous.transfer.at(-1) === lesson.transfer[2]
  if (typeof choice === 'number') {
    if (passed || (choice !== 0 && choice !== 1)) return attempt
  } else if (!passed || !question.choices.some(option => option.id === choice)) return attempt
  const next = typeof choice === 'number'
    ? { ...previous, transfer: [...previous.transfer, choice] }
    : { ...previous, retries: [...previous.retries, choice] }
  return { ...attempt, review: { ...attempt.review, [id]: next } }
}
