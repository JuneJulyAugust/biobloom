import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import { mockChapters, mockParentProgress } from '@/lib/study/mock-data'
import { openQuestionsForReview } from '@/lib/study/open-question-review'
import { hydrateStaticStudyAppDataWithAttempts } from '@/lib/study/postgres-study-data'

const conceptId = 'ch05/protein-structure-levels'
afterEach(() => vi.unstubAllGlobals())

function officialQuestion(id: string, conceptIds = [conceptId]) {
  return {
    ...ch05AuthoredQuestions[0],
    id,
    kind: 'official' as const,
    conceptIds,
    explanation: { ...ch05AuthoredQuestions[0].explanation, readMore: conceptIds },
  }
}

function attempt(id: number, questionId: string, attemptNumber: number, correct: boolean, studentId = 'student-demo') {
  return {
    id,
    student_id: studentId,
    question_id: questionId,
    attempt_number: attemptNumber,
    is_correct: correct,
    selected_choice_ids: [correct ? 'a' : 'b'],
    submitted_at: '2026-11-26T14:00:00.000Z',
  }
}

describe('Open question review', () => {
  it('holds unsubmitted plant questions while keeping previously missed plant questions', () => {
    const missed = officialQuestion('2024-Q01', [])
    const unsubmitted = officialQuestion('2024-Q02', [])
    const chapters = [{
      ...mockChapters[0],
      id: 'ch37',
      number: 37,
      officialQuestions: [unsubmitted, missed],
    }]
    const attempts = {
      [missed.id]: {
        id: 1,
        questionId: missed.id,
        selectedChoiceIds: ['b'],
        isCorrect: false,
        submittedAt: '2026-11-26T14:00:00.000Z',
        attemptNumber: 1,
      },
    }

    const queue = openQuestionsForReview(chapters, attempts, {}, 'plant-physiology')
    expect(queue.map(({ question }) => question.id)).toEqual([missed.id])
    const unlockedQueue = openQuestionsForReview(chapters, attempts, {}, 'plant-physiology', true)
    expect(unlockedQueue.map(({ question }) => question.id)).toEqual([missed.id, unsubmitted.id])
  })

  it('keeps separate area queues, groups by tag, and saves review completion in the browser', async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
    const user = userEvent.setup()
    const data = hydrateStaticStudyAppDataWithAttempts({
      chapters: [{
        ...mockChapters[0],
        officialQuestions: [
          officialQuestion('2016-Q01', ['ch05/lipids']),
          officialQuestion('2017-Q01'),
          officialQuestion('2019-Q02'),
          officialQuestion('2020-Q01'),
          officialQuestion('2021-Q01'),
          officialQuestion('2022-Q01'),
          { ...officialQuestion('2024-Q01'), correctChoiceIds: ['a', 'c'] },
        ],
      }, {
        ...mockChapters[0],
        id: 'ch52',
        number: 52,
        concepts: [],
        studyGuide: undefined,
        authoredQuestions: [],
        officialQuestions: [
          officialQuestion('2024-Q02', []),
          officialQuestion('2024-Q03', []),
        ],
      }],
      parentProgress: mockParentProgress,
    }, [
      attempt(1, '2016-Q01', 1, false),
      attempt(2, '2017-Q01', 1, false),
      attempt(3, '2019-Q02', 1, false),
      attempt(4, '2019-Q02', 2, true),
      attempt(5, '2020-Q01', 1, false, 'another-student'),
      attempt(6, '2020-Q01', 1, true),
      attempt(7, '2021-Q01', 2, true),
      attempt(8, '2022-Q01', 1, false),
      attempt(9, '2024-Q03', 1, false),
    ])

    const { unmount } = render(<StudentStudyWorkspace chapters={data.chapters} studentId="student-demo" />)
    await user.click(screen.getByRole('button', { name: 'December review' }))
    await user.click(screen.getByRole('button', { name: 'Question browser' }))
    expect(screen.getByRole('button', { name: /2024-Q03/ })).toHaveTextContent('Missed')
    expect(screen.getByRole('button', { name: /2020-Q01/ })).toHaveTextContent('Solved')
    expect(screen.getByRole('button', { name: /2019-Q02/ })).toHaveTextContent('Missed · corrected')
    await user.click(screen.getByRole('button', { name: 'Unsubmitted' }))
    expect(screen.getByRole('button', { name: /2024-Q02/ })).toHaveTextContent('Unsubmitted')
    expect(screen.queryByRole('button', { name: /2024-Q03/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Missed' }))
    expect(screen.queryByRole('button', { name: /2020-Q01/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Browse by topic' }))
    const focusAreas = within(screen.getByRole('group', { name: 'Focus areas' })).getAllByRole('button')
    expect(focusAreas.map((button) => button.textContent)).toEqual([
      'Animal anatomy and physiology', 'Genetics', 'Cell biology', 'Plant anatomy and physiology',
    ])
    expect(focusAreas[0]).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('0 to review')
    await user.click(focusAreas[2])
    expect(screen.getByRole('status')).toHaveTextContent('5 to review')
    expect(screen.getByText('1 unsubmitted in this selection')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '2017-Q01' })).toBeInTheDocument()
    expect(screen.getByText(/tagged in 6 Open exam years/i)).toBeInTheDocument()

    const questionPicker = screen.getByRole('combobox', { name: 'Question' })
    const proteinGroup = within(questionPicker).getByRole('group', { name: 'Protein Structure Levels' })
    expect(within(proteinGroup).getAllByRole('option').map((option) => (option as HTMLOptionElement).label.split(' · ')[1])).toEqual([
      '2017-Q01', '2022-Q01', '2019-Q02', '2024-Q01',
    ])
    expect(within(questionPicker).getByRole('group', { name: 'Lipids' })).toHaveTextContent('2016-Q01')
    await user.selectOptions(questionPicker, within(questionPicker).getByRole('option', { name: /2019-Q02/ }))
    expect(screen.getByText('Corrected after a miss')).toBeInTheDocument()
    expect(screen.queryByText('Answer key')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Show hint' }))
    expect(screen.queryByText('Answer key')).not.toBeInTheDocument()

    const wrongChoice = screen.getByRole('radio', { name: /Secondary structure/ })
    await user.click(wrongChoice)
    expect(wrongChoice).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    const explanation = within(screen.getByRole('region', { name: 'Worked explanation' }))
    expect(explanation.getByText('Incorrect')).toBeInTheDocument()
    expect(explanation.getByText('Last incorrect answer').nextElementSibling).toHaveTextContent('B')
    expect(explanation.getByRole('link', { name: 'Protein Structure Levels' })).toHaveAttribute(
      'href', '/?chapter=ch05&guide=ch05%2Fprotein-structure-levels',
    )
    await user.click(explanation.getByRole('button', { name: 'Mark reviewed' }))
    expect(screen.getByRole('status')).toHaveTextContent('4 to review · 1 reviewed')
    unmount()

    render(<StudentStudyWorkspace chapters={data.chapters} studentId="student-demo" />)
    await user.click(screen.getByRole('button', { name: 'December review' }))
    await user.click(screen.getByRole('button', { name: 'Question browser' }))
    await user.click(screen.getByRole('button', { name: 'Browse by topic' }))
    expect(screen.getByRole('status')).toHaveTextContent('4 to review · 1 reviewed')

    const otherAreas = screen.getByRole('combobox', { name: 'Other review areas' })
    expect(within(otherAreas).getAllByRole('option').filter((option) => !(option as HTMLOptionElement).disabled)).toHaveLength(4)
    await user.selectOptions(otherAreas, 'ecology')
    const ecologyQuestions = within(screen.getByRole('combobox', { name: 'Question' }))
    expect(ecologyQuestions.getAllByRole('option')).toHaveLength(1)
    expect(ecologyQuestions.getByRole('option', { name: /2024-Q03/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cell biology' }))
    const cellQuestions = screen.getByRole('combobox', { name: 'Question' })
    await user.selectOptions(cellQuestions, within(cellQuestions).getByRole('option', { name: /2024-Q01/ }))
    await user.click(screen.getByRole('checkbox', { name: /Tertiary structure/ }))
    await user.click(screen.getByRole('checkbox', { name: /Primary structure is the amino acid sequence/ }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    const unsubmittedExplanation = within(screen.getByRole('region', { name: 'Worked explanation' }))
    expect(unsubmittedExplanation.getByText('Correct')).toBeInTheDocument()
    expect(unsubmittedExplanation.queryByText('Last incorrect answer')).not.toBeInTheDocument()
    expect(unsubmittedExplanation.getByText('Answer key')).toBeInTheDocument()
    await user.click(unsubmittedExplanation.getByRole('button', { name: 'Mark reviewed' }))
    expect(screen.getByRole('status')).toHaveTextContent('3 to review · 2 reviewed')
  })
})
