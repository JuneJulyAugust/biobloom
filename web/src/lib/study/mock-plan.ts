import { originalQuestions } from '@/content/mocks/originals'
import { complete2019Open } from '@/content/mocks/open-2019'
import { semifinals } from '@/content/mocks/semifinals'
import { isOriginal, mockSchedule, mockTitle, type MockAssignment } from './mock-schedule'
import { openMockMinutes, type MockPaper, type MockQuestion } from './open-mock'

export type PlannedPaper = MockAssignment & {
  title: string
  questions: MockQuestion[]
  minutes: number
  playable: boolean
  sourceGap?: string
  notice?: string
}

function isSemifinal(id: string): id is keyof typeof semifinals {
  return Object.hasOwn(semifinals, id)
}

export function guidedMock(assignment: MockAssignment): PlannedPaper | undefined {
  const { id } = assignment
  const paper = { ...assignment, title: mockTitle(id), playable: true }
  if (isOriginal(id)) return { ...paper, minutes: openMockMinutes, questions: originalQuestions(id) }
  if (isSemifinal(id)) return { ...paper, ...semifinals[id] }
}

export function buildMockPlan(opens: MockPaper[]): PlannedPaper[] {
  return mockSchedule.map(assignment => {
    const guided = guidedMock(assignment)
    if (guided) return guided
    const { id } = assignment
    const paper = { ...assignment, title: mockTitle(id), minutes: openMockMinutes }
    const open = opens.find(candidate => String(candidate.year) === id)!
    const missing = open.missingQuestionNumbers.join(',')
    if (id === '2019' && missing === '48,49,50' && open.questions.length === 47) {
      return {
        ...paper, questions: complete2019Open(open.questions), playable: true,
        notice: 'Questions 17, 45 and 49 use BioBloom versions of the class questions. The order follows the class paper. Chapter Practice IDs keep their original numbering.',
      }
    }
    const sourceGap = id === '2026' && missing === '50' ? 'Question 50' : undefined
    const notice = id === '2021'
      ? 'Provisional score. The instructor flagged errors in the 2021 Open key. Check disagreements against the corrected class key when available.'
      : undefined
    return { ...paper, questions: open.questions, sourceGap, notice, playable: !missing || !!sourceGap }
  })
}
