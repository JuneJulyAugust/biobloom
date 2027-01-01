import type { EvidencePlot } from '@/content/mocks/profile-types'
import { acceptsEitherChoice, isCorrectChoiceSet } from './answer-key'
import type { ChapterDetail, Choice, Hint, StudyQuestion } from './types'

export const openMockMinutes = 50
export const decemberRetestMinutes = 110
export function semifinalMinutes(year: number) {
  return year === 2020 ? 90 : 120
}

export function mockMinutes(paperKey: string) {
  if (paperKey === 'dec-retest') return decemberRetestMinutes
  if (paperKey.startsWith('semi-')) return semifinalMinutes(Number(paperKey.slice(5)))
  return openMockMinutes
}

export function mockPauseLimit(paperKey: string) {
  return paperKey === 'dec-retest' ? 2 : 1
}

export const openMockDurationMs = openMockMinutes * 60_000
export const openMockQuestionCount = 50
export const openMockYears = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const

export type OriginalLesson = {
  foundation?: string
  bridge?: string
  concept: string
  transfer: [prompt: string, choices: [string, string], correctIndex: 0 | 1, explanation: string]
  // The worked solution explains the correct option. Each other option has its own reason.
  reasons: [string | null, string | null, string | null, string | null, string | null]
}

export type SemifinalLesson = {
  area: string
  concept: string
  transfer: OriginalLesson['transfer']
  bridge?: never
  reasons?: never
  minutes: number
}

export type MockQuestion = {
  plot?: EvidencePlot
  retest?: {
    year: string
    number: number
    firstAnswer?: string[]
    sourceChoices: Choice[]
    retestLabels: Record<string, string>
    classItem: boolean
  }
  newForClass?: true
  originalCredit?: number | null
  lesson?: (OriginalLesson & { area: string; minutes?: never }) | SemifinalLesson
  id: string
  number: number
  choices: Choice[]
  correctChoiceIds: string[]
  format: 'single' | 'multiple' | 'true-false' | 'partial-multiple' | 'written'
  promptMarkdown: string
  hints: Hint[]
  explanation: string
  points?: number
  // Grouped true/false items can award points for the group instead of each statement.
  pointsByCorrectCount?: readonly number[]
  printedNumber?: string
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

// Retain earlier review history so already reviewed questions stay complete.
export type MockReviewRecord = {
  transfer: number[]
  retries: string[]
  selfReviewed?: true
  reflection?: 'got-it' | 'ask'
}

export type MockAttempt = {
  // Alternating pause and resume timestamps. An unmatched pause freezes the clock.
  pauseEvents?: number[]
  edition?: 'class' | 'original-2027'
  review?: Record<string, MockReviewRecord>
  startedAt: number
  submittedAt?: number
  answers: Record<string, string[]>
  flagged: string[]
  currentQuestionId: string
}

export type MockAttempts = Partial<Record<string, MockAttempt>>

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
  const sectionHeading = /\s+##\s+|\s+(?:\d+ )?%\s*[A-Za-z ]+\(?\d+ [Qq]uestions\b/
  const choices = question.choices.flatMap((choice): Choice[] => {
    // Older imports appended the next section heading and sometimes its figure to option E.
    const markdown = choice.markdown.split(sectionHeading, 1)[0]!
    const parts = markdown.split(combinedMarkers)
    if (parts.length === 1) return markdown === choice.markdown ? [choice]
      : [{ ...choice, markdown, text: choice.text.split(sectionHeading, 1)[0]! }]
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

export function pausedAt(attempt: MockAttempt) {
  if (attempt.pauseEvents && attempt.pauseEvents.length % 2) return attempt.pauseEvents.at(-1)
}

export function pausesLeft(attempt: MockAttempt, paperKey: string) {
  return mockPauseLimit(paperKey) - Math.ceil((attempt.pauseEvents?.length ?? 0) / 2)
}

export function validMockPauses(attempt: MockAttempt, paperKey: string, editedAt = Infinity) {
  const events = attempt.pauseEvents
  if (!events) return true
  if (pausesLeft(attempt, paperKey) < 0) return false
  if (pausedAt(attempt) !== undefined && (attempt.submittedAt !== undefined || attempt.review)) return false
  let deadline = attempt.startedAt + mockMinutes(paperKey) * 60_000
  return events.every((time, index) => {
    const previous = events[index - 1] ?? attempt.startedAt
    if (time < previous || time > editedAt || time > (attempt.submittedAt ?? Infinity)) return false
    if (index % 2) deadline += time - previous
    else if (time >= deadline) return false
    return true
  })
}

export function mockDeadline(attempt: MockAttempt, minutes = openMockMinutes) {
  const events = attempt.pauseEvents ?? []
  let deadline = attempt.startedAt + minutes * 60_000
  for (let i = 1; i < events.length; i += 2) deadline += events[i]! - events[i - 1]!
  return deadline
}

export function isMockFinished(attempt: MockAttempt, now: number, minutes = openMockMinutes) {
  return attempt.submittedAt !== undefined || (pausedAt(attempt) ?? now) >= mockDeadline(attempt, minutes)
}

export function mockRemainingSeconds(attempt: MockAttempt, now: number, minutes = openMockMinutes) {
  return Math.max(0, Math.ceil((mockDeadline(attempt, minutes) - (pausedAt(attempt) ?? now)) / 1_000))
}

export function mockQuestionPoints(question: MockQuestion, answer: string[] | undefined) {
  if (question.unscored) return null
  if (answer === undefined) return 0
  const selected = new Set(answer)
  if (selected.size !== answer.length || answer.some(id => !question.choices.some(choice => choice.id === id))) return 0
  const maximum = question.points ?? 1
  const correct = new Set(question.correctChoiceIds)
  if (question.format === 'true-false') {
    const matches = question.choices.filter(choice => selected.has(choice.id) === correct.has(choice.id)).length
    return question.pointsByCorrectCount ? question.pointsByCorrectCount[matches]! : matches * 0.25
  }
  if (question.format === 'single') {
    return selected.size === 1 && [...selected].every((id) => correct.has(id)) ? maximum : 0
  }
  if (question.format === 'partial-multiple') {
    if (!selected.size) return 0
    const mismatches = question.choices.filter(({ id }) => selected.has(id) !== correct.has(id)).length
    const percent = [100, 70, 20][mismatches] ?? 0
    return maximum * percent / 100
  }
  return isCorrectChoiceSet(answer, question.correctChoiceIds) ? maximum : 0
}

export function mockResult(paper: Pick<MockPaper, 'questions'>, attempt: MockAttempt) {
  const scores = paper.questions.flatMap((question) => {
    const points = mockQuestionPoints(question, attempt.answers[question.id])
    return points === null ? [] : [{ points, maximum: question.points ?? 1 }]
  })
  return {
    // Sum hundredths to avoid fractional-point display errors.
    points: scores.reduce((sum, score) => sum + Math.round(score.points * 100), 0) / 100,
    maximumPoints: scores.reduce((sum, score) => sum + score.maximum, 0),
    fullyCorrect: scores.filter(score => score.points === score.maximum).length,
    unanswered: paper.questions.filter((question) => !question.unscored && attempt.answers[question.id] === undefined).length,
  }
}
