import { originalQuestions } from '@/content/mocks/originals'
import { semifinal2020 } from '@/content/mocks/semifinal-2020'
import { mockSchedule, mockTitle, type MockAssignment } from './mock-schedule'
import { openMockMinutes, type MockPaper, type MockQuestion } from './open-mock'

export type PlannedPaper = MockAssignment & {
  title: string
  questions: MockQuestion[]
  minutes: number
  playable: boolean
  sourceGap?: string
}

export function buildMockPlan(opens: MockPaper[]): PlannedPaper[] {
  return mockSchedule.map(assignment => {
    const { id } = assignment
    const paper = { ...assignment, title: mockTitle(id), minutes: openMockMinutes }
    if (id === 'original-a' || id === 'original-b') {
      return { ...paper, questions: originalQuestions(id), playable: true }
    }
    if (id === 'semi-2020') {
      return { ...paper, minutes: 90, questions: semifinal2020, playable: true }
    }
    if (id.startsWith('semi-')) {
      return { ...paper, questions: [], playable: false }
    }
    const open = opens.find(candidate => String(candidate.year) === id)!
    const missing = open.missingQuestionNumbers.join(',')
    const sourceGap = id === '2019' && missing === '48,49,50' ? 'Questions 48–50'
      : id === '2026' && missing === '50' ? 'Question 50' : undefined
    return { ...paper, questions: open.questions, sourceGap, playable: !missing || !!sourceGap }
  })
}
