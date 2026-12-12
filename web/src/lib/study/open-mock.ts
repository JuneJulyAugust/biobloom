import { acceptsEitherChoice, isCorrectChoiceSet } from './answer-key'
import type { ChapterDetail, Choice, Hint, StudyQuestion } from './types'

export const openMockMinutes = 50
export const openMockDurationMs = openMockMinutes * 60_000
export const openMockQuestionCount = 50
export const recentOpenYears = [2022, 2023, 2024, 2025, 2026] as const
export const earlierOpenYears = [2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014] as const
export const openMockYears = [...recentOpenYears, ...earlierOpenYears]

export type MockQuestion = {
  id: string
  number: number
  choices: Choice[]
  correctChoiceIds: string[]
  format: 'single' | 'multiple' | 'true-false'
  promptMarkdown: string
  hints: Hint[]
  explanation: string
  unscored?: true
  chapterId?: string
  conceptIds?: string[]
}

export type MockOnlyPaper = {
  year: number
  questions: MockQuestion[]
}

export type MockPaper = {
  year: number
  questions: MockQuestion[]
  missingQuestionNumbers: number[]
}

export type MockAttempt = {
  startedAt: number
  submittedAt?: number
  answers: Record<string, string[]>
  flagged: string[]
  currentQuestionId: string
}

export type MockAttempts = Partial<Record<number, MockAttempt>>

export function buildOpenMockPapers(chapters: ChapterDetail[], mockOnlyPapers: MockOnlyPaper[] = []): MockPaper[] {
  const questionsById = new Map(chapters.flatMap((chapter) =>
    chapter.officialQuestions.map((question) => [question.id, { question, chapterId: chapter.id }] as const),
  ))

  return openMockYears.map((year) => {
    const mockOnlyPaper = mockOnlyPapers.find((paper) => paper.year === year)
    const mockOnlyQuestions = new Map(mockOnlyPaper?.questions.map((question) => [question.number, question]))
    const questions: MockQuestion[] = []
    const missingQuestionNumbers: number[] = []
    for (let number = 1; number <= openMockQuestionCount; number++) {
      const source = mockOnlyPaper ? undefined : questionsById.get(`${year}-Q${String(number).padStart(2, '0')}`)
      const question = source
        ? mockQuestionFromStudyQuestion(source.question, source.chapterId, number)
        : mockOnlyQuestions.get(number)
      if (question) questions.push(question)
      else missingQuestionNumbers.push(number)
    }
    return { year, questions, missingQuestionNumbers }
  })
}

function mockQuestionFromStudyQuestion(question: StudyQuestion, chapterId: string, number: number): MockQuestion {
  // The study import appends scantron choices such as AB to the last single-letter choice.
  // When these choices are printed as options, the key AB denotes one option.
  const combinedMarkers = /\s+- \[ \] \*\*([A-H]{2,3})\.\*\*\s+/g
  const choices = question.choices.flatMap((choice): Choice[] => {
    const parts = choice.markdown.split(combinedMarkers)
    if (parts.length === 1) return [choice]
    const expanded = [{ ...choice, markdown: parts[0]!, text: parts[0]! }]
    for (let index = 1; index < parts.length; index += 2) {
      const label = parts[index]!
      const markdown = parts[index + 1]!
      expanded.push({ id: label.toLowerCase(), label, markdown, text: markdown })
    }
    return expanded
  })
  const combinedKey = question.correctChoiceIds.join('')
  const hasCombinedKey = combinedKey.length > 1 && choices.some((choice) => choice.id === combinedKey)
  const correctChoiceIds = hasCombinedKey ? [combinedKey] : question.correctChoiceIds
  const trueFalse = /each correct response is valued at\s+0\.25 points/i.test(question.promptMarkdown)
  const multiple = !hasCombinedKey && !acceptsEitherChoice(question.id, correctChoiceIds) && (correctChoiceIds.length > 1 || /\bselect all\b/i.test(question.promptMarkdown))

  return {
    id: question.id,
    number,
    choices,
    correctChoiceIds,
    format: trueFalse ? 'true-false' : multiple ? 'multiple' : 'single',
    promptMarkdown: question.promptMarkdown,
    hints: question.hints,
    explanation: question.explanation.answer || question.explanation.coreRule,
    chapterId,
    conceptIds: question.conceptIds,
  }
}

export function mockDeadline(attempt: MockAttempt) {
  return attempt.startedAt + openMockDurationMs
}

export function isMockFinished(attempt: MockAttempt, now: number) {
  return attempt.submittedAt !== undefined || now >= mockDeadline(attempt)
}

export function mockRemainingSeconds(attempt: MockAttempt, now: number) {
  return Math.max(0, Math.ceil((mockDeadline(attempt) - now) / 1_000))
}

export function mockQuestionPoints(question: MockQuestion, answer: string[] | undefined) {
  if (question.unscored) return null
  if (answer === undefined) return 0
  const selected = new Set(answer)
  if (selected.size !== answer.length || answer.some(id => !question.choices.some(choice => choice.id === id))) return 0
  const correct = new Set(question.correctChoiceIds)
  if (question.format === 'true-false') {
    return question.choices.filter((choice) => selected.has(choice.id) === correct.has(choice.id)).length * 0.25
  }
  if (question.format === 'single') {
    return Number(selected.size === 1 && [...selected].every((id) => correct.has(id)))
  }
  return Number(isCorrectChoiceSet(answer, question.correctChoiceIds))
}

export function mockResult(paper: MockPaper, attempt: MockAttempt) {
  const scores = paper.questions.flatMap((question) => {
    const points = mockQuestionPoints(question, attempt.answers[question.id])
    return points === null ? [] : [points]
  })
  return {
    points: scores.reduce((sum, score) => sum + score, 0),
    maximumPoints: scores.length,
    fullyCorrect: scores.filter((score) => score === 1).length,
    unanswered: paper.questions.filter((question) => !question.unscored && attempt.answers[question.id] === undefined).length,
  }
}
