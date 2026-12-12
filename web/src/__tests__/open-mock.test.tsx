import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import { parseMockAttempts, updateMockAttempt } from '@/lib/study/mock-attempt-storage'
import { mockChapters } from '@/lib/study/mock-data'
import { buildOpenMockPapers, mockQuestionPoints, mockResult, openMockDurationMs, type MockQuestion } from '@/lib/study/open-mock'
import type { StudyQuestion } from '@/lib/study/types'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function question(id: string, overrides: Partial<StudyQuestion> = {}): StudyQuestion {
  return { ...ch05AuthoredQuestions[0], id, kind: 'official', ...overrides }
}

describe('USABO Open mocks', () => {
  it('isolates an unreadable year without overwriting the damaged record', () => {
    const damaged = { startedAt: 'unknown' }
    let raw = JSON.stringify({ 2023: damaged })
    vi.stubGlobal('localStorage', {
      getItem: () => raw,
      setItem: (_key: string, value: string) => { raw = value },
    })
    const start = () => ({ startedAt: 1, currentQuestionId: '2024-Q01', answers: {}, flagged: [] })
    updateMockAttempt('mock-storage', 2024, start)
    expect(parseMockAttempts(raw)).toEqual({ 2024: start() })
    expect(() => updateMockAttempt('mock-storage', 2023, start)).toThrow('Invalid saved mock exam')
    expect(JSON.parse(raw)).toEqual({ 2023: damaged, 2024: start() })
  })

  it('keeps the original question order and scores explicit true/false and letter-pair choices', () => {
    const singleLetterChoices = ['a', 'b', 'c', 'd'].map((id) => ({
      id, label: id.toUpperCase(), text: id, markdown: id,
    }))
    const chapters = [{
      ...mockChapters[0],
      officialQuestions: [
        question('2014-Q07'),
        question('2014-Q06', {
          choices: singleLetterChoices,
          correctChoiceIds: ['a', 'c'],
          promptMarkdown: 'Each correct response is valued at\n\n0.25 points.',
        }),
        question('2015-Q02', {
          choices: [...singleLetterChoices, { id: 'e', label: 'E', markdown: 'Option E - [ ] **AB.** Combined', text: 'Option E' }],
          correctChoiceIds: ['a', 'b'],
        }),
      ],
    }]

    const papers = buildOpenMockPapers(chapters)
    expect(papers.slice(0, 6).map((paper) => paper.year)).toEqual([2022, 2023, 2024, 2025, 2026, 2021])
    const paper2014 = papers.find((paper) => paper.year === 2014)!
    expect(paper2014.questions.map(({ number }) => number)).toEqual([6, 7])
    const trueFalse = paper2014.questions[0]!
    expect(mockQuestionPoints(trueFalse, undefined)).toBe(0)
    expect(mockQuestionPoints(trueFalse, [])).toBe(0.5)
    expect(mockQuestionPoints(trueFalse, ['a'])).toBe(0.75)
    expect(mockQuestionPoints(trueFalse, ['x'])).toBe(0)
    expect(mockQuestionPoints(trueFalse, ['a', 'a'])).toBe(0)
    const combined = papers.find((paper) => paper.year === 2015)!.questions[0]!
    expect(combined.format).toBe('single')
    expect(combined.choices.at(-1)).toMatchObject({ id: 'ab', label: 'AB', markdown: 'Combined' })
    expect(mockQuestionPoints(combined, ['ab'])).toBe(1)
    expect(mockQuestionPoints(combined, ['a', 'b'])).toBe(0)
  })

  it('accepts either defensible choice and leaves an unscored item out of the result', () => {
    const alternative: MockQuestion = {
      id: '2025-Q02', number: 2, format: 'single',
      choices: ['b', 'd'].map((id) => ({ id, label: id.toUpperCase(), text: id, markdown: id })),
      correctChoiceIds: ['b', 'd'], promptMarkdown: 'A prompt', hints: [], explanation: 'An explanation',
    }
    const unscored: MockQuestion = { ...alternative, id: '2025-Q18', number: 18, unscored: true, correctChoiceIds: [] }
    const paper = { year: 2025, questions: [alternative, unscored], missingQuestionNumbers: [] }

    expect(mockQuestionPoints(alternative, ['b'])).toBe(1)
    expect(mockQuestionPoints(alternative, ['d'])).toBe(1)
    expect(mockQuestionPoints(alternative, ['b', 'd'])).toBe(0)
    expect(mockQuestionPoints(unscored, ['d'])).toBeNull()
    expect(mockResult(paper, { startedAt: 0, answers: { '2025-Q02': ['d'] }, flagged: [], currentQuestionId: '2025-Q18' }))
      .toEqual({ points: 1, maximumPoints: 1, fullyCorrect: 1, unanswered: 0 })
  })

  it('resumes at the saved question and locks answers at the original deadline', async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start)
    const user = userEvent.setup()
    const chapters = [{
      ...mockChapters[0],
      officialQuestions: Array.from({ length: 50 }, (_, index) =>
        question(`2022-Q${String(index + 1).padStart(2, '0')}`),
      ),
    }]
    const { unmount } = render(<StudentStudyWorkspace chapters={chapters} studentId="student-demo" />)
    const navigation = within(screen.getByRole('navigation', { name: 'Study sections' }))
    expect(navigation.getAllByRole('button').map((button) => button.textContent)).toEqual(['Chapters', 'Review', 'Mock exams'])
    expect(navigation.getByRole('button', { name: 'Chapters' })).toHaveAttribute('aria-current', 'page')
    await user.click(navigation.getByRole('button', { name: 'Mock exams' }))
    expect(navigation.getByRole('button', { name: 'Mock exams' })).toHaveAttribute('aria-current', 'page')
    expect(within(screen.getByRole('region', { name: 'Recent papers' })).getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent))
      .toEqual(['2022', '2023', '2024', '2025', '2026'])
    await user.click(screen.getByRole('button', { name: 'Open paper for 2022' }))
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    expect(screen.getByRole('timer')).toHaveTextContent('50:00')
    expect(screen.queryByText('Answer key')).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }))
    await user.click(screen.getByRole('button', { name: 'Flag question' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('button', { name: 'Question 1, answered, flagged' })).toBeInTheDocument()

    await user.click(navigation.getByRole('button', { name: 'Review' }))
    expect(navigation.getByRole('button', { name: 'Review' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'December review' })).toBeInTheDocument()

    clock.mockReturnValue(start + 60_000)
    unmount()
    render(<StudentStudyWorkspace chapters={chapters} studentId="student-demo" initialStudyArea="mock" initialMockYear="2022" />)
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('49:00')

    clock.mockReturnValue(start + openMockDurationMs)
    // The student may click before the timer display repaints. That answer is already too late.
    await user.click(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }))
    act(() => fireEvent(window, new Event('focus')))
    expect(screen.getByRole('heading', { name: '2022 USABO Open results' })).toBeInTheDocument()
    expect(screen.getByText('Time expired')).toBeInTheDocument()
    expect(screen.getByText(/1 fully correct · 49 unanswered/)).toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })

  it('suggests the next paper, answers from the keyboard, and resumes the latest exam', async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start)
    const user = userEvent.setup()
    const paperQuestions = (year: number) => Array.from({ length: 50 }, (_, index) =>
      question(`${year}-Q${String(index + 1).padStart(2, '0')}`),
    )
    const chapters = [{ ...mockChapters[0], officialQuestions: [...paperQuestions(2022), ...paperQuestions(2023)] }]
    render(<StudentStudyWorkspace chapters={chapters} initialStudyArea="mock" studentId="student-demo" />)

    const suggestion = screen.getByRole('region', { name: '2023 USABO Open' })
    expect(within(suggestion).getByText('Suggested next paper')).toBeInTheDocument()
    await user.click(within(suggestion).getByRole('button', { name: 'Open paper' }))
    expect(screen.getByRole('heading', { name: 'Keyboard' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))

    await user.keyboard('a')
    expect(screen.getAllByRole('radio')[0]).toBeChecked()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('heading', { name: 'Question 1' })).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: 'Question 3' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Question 50, unanswered' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('heading', { name: 'Question 50' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All mock exams' }))
    expect(within(screen.getByRole('region', { name: '2023 USABO Open' })).getByText('1 / 50 answered · 50:00 left'))
      .toBeInTheDocument()
    clock.mockReturnValue(start + 1_000)
    await user.click(screen.getByRole('button', { name: 'Open paper for 2022' }))
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    await user.click(screen.getByRole('button', { name: 'All mock exams' }))

    const running = screen.getByRole('region', { name: '2022 USABO Open' })
    expect(within(running).getByText('Exam in progress')).toBeInTheDocument()
    await user.click(within(running).getByRole('button', { name: 'Resume exam' }))
    expect(screen.getByRole('heading', { name: 'Question 1' })).toBeInTheDocument()
  })

  it('shows no next-paper suggestion when no paper can be played', () => {
    render(<StudentStudyWorkspace
      chapters={[{ ...mockChapters[0], officialQuestions: [] }]}
      initialStudyArea="mock"
      studentId="student-demo"
    />)

    expect(screen.getByRole('heading', { name: 'USABO Open mocks' })).toBeInTheDocument()
    expect(screen.queryByText('Suggested next paper')).not.toBeInTheDocument()
  })

  it('runs the 49-question 2026 import without chapter membership and shows help after submission', async () => {
    const user = userEvent.setup()
    const questions = Array.from({ length: 49 }, (_, index): MockQuestion => ({
      id: `2026-Q${String(index + 1).padStart(2, '0')}`,
      number: index + 1,
      format: 'single',
      choices: [{ id: 'a', label: 'A', text: 'Choice one', markdown: 'Choice one' }],
      correctChoiceIds: ['a'],
      promptMarkdown: 'A mock-only prompt',
      hints: [{ title: 'Hint', body: 'A mock-only hint' }],
      explanation: 'A mock-only explanation',
    }))
    render(<StudentStudyWorkspace
      chapters={mockChapters}
      initialStudyArea="mock"
      initialMockYear="2026"
      mockOnlyPapers={[{ year: 2026, questions }]}
      studentId="mock-import-test"
    />)

    expect(screen.getByText(/Question 50 missing/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    expect(screen.getByText('A mock-only prompt')).toBeVisible()
    expect(screen.queryByText('A mock-only hint')).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Choice one/ }))
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(within(screen.getByRole('region', { name: 'Confirm exam submission' })).getByRole('button', { name: /^Submit exam/ }))

    expect(screen.getByRole('heading', { name: '2026 USABO Open results' })).toBeVisible()
    expect(screen.getByText(/1 fully correct · 48 unanswered/)).toBeVisible()
    expect(screen.getByText('A mock-only explanation')).toBeVisible()
    await user.click(screen.getByText('Show hints'))
    expect(screen.getByText('A mock-only hint')).toBeVisible()
  })
})

it('keeps an explicit all-false answer distinct from a blank through submission and score review', async () => {
  const user = userEvent.setup()
  const saved = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  })
  const choices = ['a', 'b', 'c', 'd'].map(id => ({ id, label: id.toUpperCase(), text: 'Statement ' + id, markdown: 'Statement ' + id }))
  const bank = Array.from({ length: 50 }, (_, index) => question('2014-Q' + String(index + 1).padStart(2, '0')))
  bank[0] = question('2014-Q01', { choices, correctChoiceIds: [], promptMarkdown: 'Each correct response is valued at 0.25 points.' })
  render(<StudentStudyWorkspace chapters={[{ ...mockChapters[0], officialQuestions: bank }]}
    studentId="mock-score-regression" initialStudyArea="mock" initialMockYear="2014" />)
  await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
  await user.click(screen.getByRole('button', { name: 'Flag question' }))
  await user.click(screen.getByRole('button', { name: 'Flag question' }))
  expect(screen.getByRole('button', { name: 'Flag question' })).toHaveAttribute('aria-pressed', 'false')
  const first = screen.getAllByRole('checkbox')[0]!
  await user.click(first)
  expect(first).toBeChecked()
  await user.click(first)
  expect(screen.getByRole('button', { name: 'Question 1, unanswered' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Record all false' }))
  expect(screen.getByRole('button', { name: 'Question 1, answered' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Clear answer' }))
  expect(screen.getByRole('button', { name: 'Question 1, unanswered' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Record all false' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Previous' }))
  expect(screen.getByRole('heading', { name: 'Question 1' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Next unanswered' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Flag question' }))
  await user.click(screen.getByRole('button', { name: 'Question 1, answered' }))
  await user.click(screen.getByRole('button', { name: 'Next flagged' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Question 50, unanswered' }))
  const main = screen.getByRole('article')
  await user.click(within(main).getByRole('button', { name: 'Finish exam' }))
  expect(screen.getByText('49 questions are unanswered.')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Keep working' })).toHaveFocus()
  await user.keyboard('a{ArrowLeft}')
  expect(screen.getByRole('heading', { name: 'Question 50' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Question 50, unanswered' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Keep working' }))
  expect(screen.queryByText('Submit your exam?')).toBeNull()
  await user.click(within(main).getByRole('button', { name: 'Finish exam' }))
  await user.click(screen.getByRole('button', { name: 'Submit exam' }))
  expect(screen.getByRole('heading', { name: '2014 USABO Open results' })).toBeVisible()
  const resultNav = within(screen.getByRole('navigation', { name: 'Result question navigation' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
  await user.click(resultNav.getByRole('button', { name: 'Next to review' }))
  expect(screen.getByRole('heading', { name: 'Question 3' })).toBeVisible()
  await user.click(resultNav.getByRole('button', { name: 'Next flagged' }))
  await user.click(resultNav.getByRole('button', { name: 'Previous' }))
  expect(screen.getByRole('heading', { name: 'Question 1' })).toHaveFocus()
  expect(screen.getByText('All false')).toBeVisible()
  expect(screen.getAllByText(/You marked false · Key false · 0.25 point/)).toHaveLength(4)
  await user.click(within(screen.getByRole('complementary', { name: 'Answer breakdown' })).getByRole('button', { name: /Question 1,/ }))
  await user.click(resultNav.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toHaveFocus()
  expect(within(screen.getByRole('region', { name: 'Answer explanation' })).getByText('Unanswered')).toBeVisible()
})

it('shows a retryable storage error without starting an attempt until it can be saved', async () => {
  const user = userEvent.setup()
  const setItem = vi.fn(() => { throw new Error('Storage quota') })
  vi.stubGlobal('localStorage', { getItem: vi.fn(() => null), setItem })
  const bank = Array.from({ length: 50 }, (_, index) => question('2022-Q' + String(index + 1).padStart(2, '0')))
  render(<StudentStudyWorkspace chapters={[{ ...mockChapters[0], officialQuestions: bank }]}
    studentId="mock-storage-regression" initialStudyArea="mock" initialMockYear="2022" />)
  await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
  expect(setItem).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('alert')).toHaveTextContent('The browser could not save this change.')
  expect(screen.queryByRole('timer')).toBeNull()
  expect(screen.getByRole('button', { name: 'Start 50-minute mock' })).toBeEnabled()
})
