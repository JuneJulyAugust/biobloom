import { practiceProfile } from '@/content/mocks/practice-profiles'
import { originalQuestions } from '@/content/mocks/originals'
import { complete2019Open } from '@/content/mocks/open-2019'
import { decemberClassQuestions } from '@/content/mocks/class-opens-december'
import { januaryClassQuestions } from '@/content/mocks/class-opens-january'
import { semifinals } from '@/content/mocks/semifinals'
import { isOriginal, mockCatalog, mockTitle, type MockAssignment } from './mock-schedule'
import { decemberRetestMinutes, isMockFinished, mockQuestionPoints, mockResult, openMockMinutes, type MockAttempt, type MockPaper, type MockQuestion } from './open-mock'
import { inClassOrder2025 } from './class-order'

export type PlannedPaper = MockAssignment & {
  profile?: '2025' | '2026'
  title: string
  questions: MockQuestion[]
  previousQuestions?: MockQuestion[]
  minutes: number
  playable: boolean
  sourceGap?: string
  notice?: string
}

// Never change a running paper or calculate a historical score with the classroom key.
export function timedResult(paper: PlannedPaper, attempt: MockAttempt) {
  const questions = attempt.edition ? paper.questions : paper.previousQuestions ?? paper.questions
  return mockResult({ questions }, attempt)
}

export function paperForAttempt(paper: PlannedPaper, attempt: MockAttempt | undefined, now: number): PlannedPaper {
  if (!attempt || attempt.edition || !paper.previousQuestions) return paper
  // An original revision can replace a question entirely. Keep its entire
  // earlier paper for the attempt, including all answer and review screens.
  if (isOriginal(paper.id)) return { ...paper, questions: paper.previousQuestions, previousQuestions: undefined, profile: undefined }
  if (!isMockFinished(attempt, now, paper.minutes)) {
    return { ...paper, questions: paper.previousQuestions }
  }
  const originals = new Map(paper.previousQuestions.map(q => [q.id, q]))
  const questions = paper.questions.map(q => {
    const answer = attempt.answers[q.id]
    const original = originals.get(q.id)
    if (!original || answer?.some(id => !q.choices.some(choice => choice.id === id))) {
      return { ...q, newForClass: true as const }
    }
    if (!answer) return q
    const originalCredit = mockQuestionPoints(original, answer)
    return originalCredit === mockQuestionPoints(q, answer) ? q : { ...q, originalCredit }
  })
  return { ...paper, questions }
}

function isSemifinal(id: string): id is keyof typeof semifinals {
  return Object.hasOwn(semifinals, id)
}

export function guidedMock(assignment: MockAssignment): PlannedPaper | undefined {
  const { id } = assignment
  const paper = { ...assignment, title: mockTitle(id), playable: true }
  if (id === 'dec-retest') return { ...paper, questions: [], minutes: decemberRetestMinutes, playable: false }
  if (isOriginal(id)) return { ...paper, minutes: openMockMinutes, ...practiceProfile(id, originalQuestions(id)) }
  if (isSemifinal(id)) return { ...paper, ...semifinals[id] }
}

export function buildMockPlan(opens: MockPaper[]): PlannedPaper[] {
  return mockCatalog.map(assignment => {
    const guided = guidedMock(assignment)
    if (guided) return guided
    const { id } = assignment
    const paper = { ...assignment, title: mockTitle(id), minutes: openMockMinutes }
    const open = opens.find(candidate => String(candidate.year) === id)!
    const missing = open.missingQuestionNumbers.join(',')
    if (id === '2019' && missing === '48,49,50' && open.questions.length === 47) {
      const previousQuestions = complete2019Open(open.questions)
      return { ...paper, questions: decemberClassQuestions(id, previousQuestions), previousQuestions, playable: true }
    }
    if (missing) {
      const sourceGap = id === '2026' && missing === '50' ? 'Question 50' : undefined
      return { ...paper, questions: open.questions, sourceGap, playable: !!sourceGap }
    }
    const questions = id === '2025' ? inClassOrder2025(open.questions)
      : id === '2024' ? decemberClassQuestions(id, open.questions)
      : januaryClassQuestions(id, open.questions)
    const notice = id === '2021'
      ? 'Provisional score. The instructor flagged errors in the published key. Use the corrected class key when available.'
      : id === '2024'
      ? 'Provisional score. The linked key does not match this paper. BioBloom suggests answers for 45 questions and leaves five open for discussion.'
      : id === '2022'
      ? 'The class paper skips Q48. Follow the printed numbers. The answers for Q33–47 use the next row in the key.'
      : undefined
    return { ...paper, questions, playable: true, notice,
      previousQuestions: questions === open.questions ? undefined : open.questions,
      sourceGap: id === '2022' ? 'Question 48' : undefined }
  })
}
