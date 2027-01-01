import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Compile the large lazy-loaded exam bank before starting the DOM query timeout.
import '@/components/open-mock-workspace'
import { OpenStudyGuide } from '@/components/open-study-guide'
import { buildMockPlan } from '@/lib/study/mock-plan'
import { topics } from '@/content/mocks/open-study-topics'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import { attemptKey, parseMockAttempts, updateMockAttempt } from '@/lib/study/mock-attempt-storage'
import { mockChapters } from '@/lib/study/mock-data'
import { buildOpenMockPapers, mockQuestionPoints, mockResult, openMockDurationMs, type MockQuestion } from '@/lib/study/open-mock'
import type { StudyQuestion } from '@/lib/study/types'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function question(id: string, overrides: Partial<StudyQuestion> = {}): StudyQuestion {
  return { ...ch05AuthoredQuestions[0], id, kind: 'official', ...overrides }
}

describe('USABO Open mocks', () => {
  it('validates pauses against each paper’s actual timer and keeps the saved break on a bad update', () => {
    for (const { id, minutes } of buildMockPlan(buildOpenMockPapers([]))) {
      const key = attemptKey(id)
      const deadline = 1 + minutes * 60_000
      const read = (pauseEvents: number[]) => parseMockAttempts(JSON.stringify({
        [key]: { startedAt: 1, currentQuestionId: id + '-Q01', answers: {}, flagged: [], pauseEvents },
      }))[id]
      expect(read([deadline - 1])).toBeDefined()
      expect(read([deadline])).toBeUndefined()
      expect(Boolean(read([1, 2, 3]))).toBe(id === 'dec-retest')
    }
    const paused = { startedAt: 1, currentQuestionId: '2026-Q01', answers: {}, flagged: [], pauseEvents: [2] }
    updateMockAttempt('break-limit', 2026, () => paused)
    expect(() => updateMockAttempt('break-limit', 2026, () => ({ ...paused, pauseEvents: [2, 3, 4] }))).toThrow('Invalid mock pause history')
    updateMockAttempt('break-limit', 2026, current => {
      expect(current).toEqual(paused)
      return current
    })
  })

  it('freezes a single Open break across reloads and submits after 50 active minutes', async () => {
    const user = userEvent.setup()
    const chapters = [{
      ...mockChapters[0],
      officialQuestions: Array.from({ length: 50 }, (_, i) => question('2023-Q' + String(i + 1).padStart(2, '0'))),
    }]
    const mount = () => render(<StudentStudyWorkspace chapters={chapters} studentId="open-break" initialStudyArea="mock" initialMockId="2023" />)
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start)
    const view = mount()
    await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Flag question' }))
    await user.keyboard('a')
    clock.mockReturnValue(start + 90_000)
    await user.click(screen.getByRole('button', { name: 'Pause · 1 left' }))
    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Finish exam' })).toBeNull()
    await user.keyboard('b{ArrowRight}')
    view.unmount()
    const breakMs = 60 * 60_000
    clock.mockReturnValue(start + 90_000 + breakMs)
    mount()
    expect(await screen.findByText(/48:30 remaining/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'All mock exams' }))
    expect(screen.getByText('Exam paused')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Resume exam for 2023' }))
    await user.click(screen.getByRole('button', { name: 'Resume exam' }))
    expect(screen.getByRole('timer')).toHaveTextContent('48:30')
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
    expect(screen.getAllByRole('radio')[0]).toBeChecked()
    expect(screen.getByRole('button', { name: 'Flag question' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'No pauses left' })).toBeDisabled()
    clock.mockReturnValue(start + openMockDurationMs + breakMs - 1)
    act(() => fireEvent(window, new Event('focus')))
    expect(screen.getByRole('timer')).toHaveTextContent('00:01')
    clock.mockReturnValue(start + openMockDurationMs + breakMs)
    act(() => fireEvent(window, new Event('focus')))
    expect(screen.getByText('Time expired')).toBeVisible()
    expect(screen.queryByRole('button', { name: /pause/i })).toBeNull()
  })

  it('keeps a 110-minute retest across reloads and reports shuffled choices in source order', async () => {
    const user = userEvent.setup()
    const id = 'retest-demo'
    const questions = (year: number) => Array.from({ length: 50 }, (_, i) =>
      question(year + '-Q' + String(i + 1).padStart(2, '0'), {
        correctChoiceIds: ['a'],
        ...(year === 2018 && i === 0 && { choices: ['a', 'b'].map((id, j) => ({
          id, label: id.toUpperCase(), text: String(j + 4) + '.', markdown: String(j + 4) + '.',
        })) }),
      }))
    const chapters = [{ ...mockChapters[0], officialQuestions: [2018, 2019, 2024, 2025].flatMap(questions) }]
    for (const year of [2018, 2019, 2024, 2025]) {
      updateMockAttempt(id, year, () => ({
        startedAt: 1, submittedAt: 2, answers: { [year + '-Q01']: ['b'] },
        currentQuestionId: year + '-Q01', flagged: [],
      }))
    }
    const mount = () => render(<StudentStudyWorkspace chapters={chapters} studentId={id} initialStudyArea="mock" initialMockId="dec-retest" />)
    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start)
    const view = mount()
    await user.click(await screen.findByRole('button', { name: 'Start 110-minute retest' }))
    expect(screen.getByRole('timer')).toHaveTextContent('110:00')
    expect(screen.getByText('4.')).toBeVisible()
    expect(screen.getByText('5.')).toBeVisible()
    await user.keyboard('a')
    expect(screen.getAllByRole('radio')[0]).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Pause · 2 left' }))
    expect(screen.queryByRole('radio')).toBeNull()
    view.unmount()
    clock.mockReturnValue(start + 86_400_000)
    const paused = mount()
    expect(await screen.findByText(/110:00 remaining · 1 pause left/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Resume retest' }))
    await user.click(screen.getByRole('button', { name: 'Pause · 1 left' }))
    clock.mockReturnValue(start + 86_400_000 + 5000)
    await user.click(screen.getByRole('button', { name: 'Resume retest' }))
    expect(screen.getByRole('button', { name: 'No pauses left' })).toBeDisabled()
    paused.unmount()
    const adjusted = start + 86_400_000 + 5000
    clock.mockReturnValue(adjusted + 109 * 60_000)
    const resumed = mount()
    expect((await screen.findAllByRole('radio'))[0]).toBeChecked()
    expect(screen.getByRole('timer')).toHaveTextContent('01:00')
    resumed.unmount()
    clock.mockReturnValue(adjusted + 110 * 60_000)
    mount()
    expect(await screen.findByLabelText('Retest comparison')).toHaveTextContent('New · 2025 class')
    expect(screen.getByText('First attempt')).toBeVisible()
    expect(screen.getByText('Same choice twice')).toBeVisible()
    clock.mockRestore()
  })

  it('opens the study map and returns to the library without starting an exam', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={mockChapters} studentId="map-demo" initialStudyArea="mock" />)
    const navigation = within(screen.getByRole('navigation', { name: 'Study sections' }))
    const map = navigation.getByRole('button', { name: 'January study map' })
    await user.click(map)
    expect(await screen.findByText(/Finish an Open/)).toBeVisible()
    expect(map).toHaveAttribute('aria-current', 'page')
    expect(window.location.search).toBe('?study=mock&paper=open-study')
    await user.click(navigation.getByRole('button', { name: 'Mock exams' }))
    expect(navigation.getByRole('button', { name: 'Mock exams' })).toHaveAttribute('aria-current', 'page')
    expect(window.location.search).toBe('?study=mock')
    await user.click(map)
    await user.click(screen.getByRole('button', { name: 'All mock exams' }))
    expect(screen.getByRole('heading', { name: 'Mock exam plan' })).toBeVisible()
  })

  it('counts only comparable answers and loads video segments with explicit boundaries on demand', async () => {
    const user = userEvent.setup()
    const papers = buildMockPlan(buildOpenMockPapers([]))
    const paper = papers.find(p => p.id === '2018')!
    const item = papers.find(p => p.id === 'original-a')!.questions[0]!
    paper.playable = true
    paper.questions = [20, 24, 11, 25, 12, 4].map(number => ({ ...item, id: 'q' + number, number,
      promptMarkdown: 'Which is FALSE?', correctChoiceIds: ['a'], newForClass: number === 12 ? true : undefined,
      originalCredit: number === 25 ? 1 : undefined }))
    const attempt = { startedAt: 1, submittedAt: 2, currentQuestionId: 'q20', flagged: ['q20'],
      answers: { q20: ['b'], q24: ['a'], q11: ['b'], q25: ['b'], q12: ['b'], 'semi-2023-Q61': ['a'] } }
    render(<OpenStudyGuide papers={papers} attempts={{ 2018: attempt, 'semi-2023': attempt }} now={3} back={() => {}} />)
    expect(screen.getByText('2 misses in 3 comparable answers')).toBeVisible()
    expect(screen.getByText(/2023 Semifinal · Separate/)).toBeVisible()
    expect(screen.getByText(/2018 Q20 · B → A/)).toBeVisible()
    for (const topic of topics) {
      await user.click(screen.getByRole('button', { name: new RegExp(topic.title) }))
      for (const [label, video, start, end] of topic.clips) {
        const toSeconds = (stamp: string) => stamp.split(':').reduce((n, v) => n * 60 + Number(v), 0)
        expect(toSeconds(end)).toBeGreaterThan(toSeconds(start))
        const button = screen.getByRole('button', { name: new RegExp(label) })
        expect(button).toHaveTextContent(start + ' – ' + end)
        fireEvent.click(button)
        expect(screen.getByTitle(label).getAttribute('src')).toContain(video + '?start=' + toSeconds(start) + '&end=' + toSeconds(end))
        fireEvent.click(button)
        expect(screen.queryByTitle(label)).toBeNull()
      }
    }
  })

  it('prioritizes recurring misses by completed Open using the printed classroom numbers', () => {
    const papers = buildMockPlan(buildOpenMockPapers([]))
    const item = papers.find(p => p.id === 'original-a')!.questions[0]!
    const makeQuestion = (number: number) => ({ ...item, id: 'q' + number, number, correctChoiceIds: ['a'] })
    for (const paper of papers) {
      if (paper.id === '2026') paper.questions = [1, 3, 31, 37].map(makeQuestion)
      else if (paper.id === '2022') paper.questions = [{ ...makeQuestion(40), printedNumber: '39' }]
      else if (['2021', 'original-a', 'dec-retest'].includes(paper.id)) paper.questions = [makeQuestion(1)]
      else continue
      paper.playable = true
    }
    const attempt = { startedAt: 1, submittedAt: 2, currentQuestionId: 'q1', flagged: [],
      answers: { q1: ['a'], q3: ['b'], q31: ['b'], q37: ['b'], q40: ['b'] } }
    render(<OpenStudyGuide papers={papers} attempts={{
      2026: attempt, 2022: attempt, 2021: { ...attempt, submittedAt: undefined },
      'original-a': attempt, 'dec-retest': attempt,
    }} now={3} back={() => {}} />)
    expect(screen.getByText('4 misses in 5 comparable answers')).toBeVisible()
    expect(screen.getByText('Plant biology').parentElement).toHaveTextContent('0 / 1 missed')
    expect(screen.getByText('Cell biology').parentElement).toHaveTextContent('2 / 2 missed')
    // Two papers with one miss each take priority over two misses on one paper.
    expect(screen.getByRole('button', { name: /Alleles and conditional probability/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/2022 Q39 · B → A/)).toBeVisible()
    expect(screen.getByText(/2026 Q3 · B → A/)).toBeVisible()
    expect(screen.queryByText(/2023 Open Q48/)).toBeNull()
  })

  it('ends a choice before the next subject heading in older chapter imports', () => {
    for (const heading of ['5% Biosystematics (1 Question)', 'BIOSYSTEMATICS (5%, 2 questions) ## Questions49 and 50: ![tree](tree.png)']) {
      const text = 'Natural selection. ## ' + heading
      const choices = [{ id: 'e', label: 'E', text, markdown: text }]
      const source = question('2019-Q46', { choices, correctChoiceIds: ['e'] })
      const paper = buildOpenMockPapers([{ ...mockChapters[0], officialQuestions: [source] }]).find(p => p.year === 2019)!
      expect(paper.questions[0]!.choices[0]).toEqual({ id: 'e', label: 'E', text: 'Natural selection.', markdown: 'Natural selection.' })
      expect(source.choices[0]!.markdown).toBe(text)
      expect(mockQuestionPoints(paper.questions[0]!, ['e'])).toBe(1)
    }
  })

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
        question('2019-Q07'),
        question('2019-Q06', {
          choices: singleLetterChoices,
          correctChoiceIds: ['a', 'c'],
          promptMarkdown: 'Each correct response is valued at\n\n0.25 points.',
        }),
        question('2020-Q02', {
          choices: [...singleLetterChoices, { id: 'e', label: 'E', markdown: 'Option E - [ ] **AB.** Combined', text: 'Option E' }],
          correctChoiceIds: ['a', 'b'],
        }),
      ],
    }]

    const papers = buildOpenMockPapers(chapters)
    expect(papers.map((paper) => paper.year)).toEqual([2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])
    const paper2019 = papers.find((paper) => paper.year === 2019)!
    expect(paper2019.questions.map(({ number }) => number)).toEqual([6, 7])
    const trueFalse = paper2019.questions[0]!
    expect(mockQuestionPoints(trueFalse, undefined)).toBe(0)
    expect(mockQuestionPoints(trueFalse, [])).toBe(0.5)
    expect(mockQuestionPoints(trueFalse, ['a'])).toBe(0.75)
    expect(mockQuestionPoints(trueFalse, ['x'])).toBe(0)
    expect(mockQuestionPoints(trueFalse, ['a', 'a'])).toBe(0)
    const combined = papers.find((paper) => paper.year === 2020)!.questions[0]!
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
    expect(navigation.getAllByRole('button').map((button) => button.textContent)).toEqual(['Chapters', 'December review', 'January study map', 'Mock exams'])
    expect(navigation.getByRole('button', { name: 'Chapters' })).toHaveAttribute('aria-current', 'page')
    await user.click(navigation.getByRole('button', { name: 'Mock exams' }))
    expect(navigation.getByRole('button', { name: 'Mock exams' })).toHaveAttribute('aria-current', 'page')
    expect(within(await screen.findByRole('region', { name: 'December 2026' })).getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent))
      .toEqual(['2025 USABO Open', '2019 USABO Open', '2024 USABO Open', '2018 USABO Open', '2023 Semifinal', 'Open retest · December papers', '2026 USABO Open', '2023 USABO Open'])
    expect(within(screen.getByRole('region', { name: 'January 2027' })).getAllByRole('heading', { level: 4 }).map(heading => heading.textContent))
      .toEqual(['2021 USABO Open', '2022 USABO Open', '2020 USABO Open', ...[...'ABCDEFGHIJKLMNO'].map(letter => 'BioBloom original ' + letter)])
    await user.click(screen.getByRole('button', { name: 'Open paper for 2022' }))
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    expect(screen.getByRole('timer')).toHaveTextContent('50:00')
    expect(screen.queryByText('Answer key')).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }))
    await user.click(screen.getByRole('button', { name: 'Flag question' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('button', { name: 'Question 1, answered, flagged' })).toBeInTheDocument()

    await user.click(navigation.getByRole('button', { name: 'December review' }))
    expect(navigation.getByRole('button', { name: 'December review' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'December review' })).toBeInTheDocument()

    clock.mockReturnValue(start + 60_000)
    unmount()
    render(<StudentStudyWorkspace chapters={chapters} studentId="student-demo" initialStudyArea="mock" initialMockId="2022" />)
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('49:00')

    clock.mockReturnValue(start + openMockDurationMs)
    // The student may click before the timer display repaints. That answer is already too late.
    await user.click(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }))
    act(() => fireEvent(window, new Event('focus')))
    expect(screen.getByRole('heading', { name: '2022 USABO Open results' })).toBeInTheDocument()
    expect(screen.getByText('Time expired')).toBeInTheDocument()
    expect(screen.getByText(/1 fully correct · 48 unanswered/)).toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })

  it('suggests the next paper, answers from the keyboard, and resumes the latest exam', async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
    const start = new Date('2027-01-01T09:00:00-05:00').getTime()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start)
    const user = userEvent.setup()
    const paperQuestions = (year: number) => Array.from({ length: 50 }, (_, index) =>
      question(`${year}-Q${String(index + 1).padStart(2, '0')}`),
    )
    const chapters = [{ ...mockChapters[0], officialQuestions: [...paperQuestions(2022), ...paperQuestions(2021)] }]
    render(<StudentStudyWorkspace chapters={chapters} initialStudyArea="mock" studentId="student-demo" />)

    // The January 1 appointment precedes the January 2 paper.
    const suggestion = await screen.findByRole('region', { name: '2021 USABO Open' })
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
    expect(within(screen.getByRole('region', { name: '2021 USABO Open' })).getByText('1 / 50 answered · 50:00 left'))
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

  it('keeps original mocks available when the chapter bank is empty', async () => {
    render(<StudentStudyWorkspace
      chapters={[{ ...mockChapters[0], officialQuestions: [] }]}
      initialStudyArea="mock"
      studentId="student-demo"
    />)

    expect(await screen.findByRole('heading', { name: 'Mock exam plan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open paper for BioBloom original A' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Open paper for BioBloom original B' })).toBeEnabled()
    expect(screen.getByText('16 independent mocks · 1 retest')).toBeVisible()
    expect(screen.getAllByRole('button', { name: /Open paper for BioBloom original/ })).toHaveLength(15)
  })

  it('cycles through exception misses and unflagged misses without modifying saved answers', async () => {
    const user = userEvent.setup()
    const questions = Array.from({ length: 49 }, (_, index): MockQuestion => ({
      id: `2026-Q${String(index + 1).padStart(2, '0')}`,
      number: index + 1,
      format: 'single',
      choices: ['a', 'b'].map(id => ({ id, label: id.toUpperCase(), text: id, markdown: id })),
      correctChoiceIds: ['a'],
      promptMarkdown: index === 0 ? 'Identify the receptor.' : `Which statement in group ${index} is FALSE?`,
      hints: [],
      explanation: 'Worked example',
    }))
    const answers = { '2026-Q01': ['b'], '2026-Q02': ['b'], '2026-Q03': ['b'], '2026-Q04': ['a'] }
    const attempt = { startedAt: 1, submittedAt: 2, currentQuestionId: '2026-Q01', answers, flagged: ['2026-Q02', '2026-Q03'] }
    const store = JSON.stringify({ 2026: attempt })
    vi.stubGlobal('localStorage', { getItem: (key: string) => key.includes('openMocks') ? store : null, setItem: vi.fn() })
    render(<StudentStudyWorkspace chapters={mockChapters} initialStudyArea="mock" initialMockId="2026"
      mockOnlyPapers={[{ year: 2026, questions }]} studentId="review-navigation" />)
    const exceptions = await screen.findByRole('button', { name: 'Exception questions · 2 of 3 missed' })
    expect(screen.getByText('Identify the receptor.')).toBeVisible()
    await user.click(exceptions)
    expect(screen.getByText('Which statement in group 1 is FALSE?')).toBeVisible()
    await user.click(exceptions)
    expect(screen.getByText('Which statement in group 2 is FALSE?')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Unflagged misses · 1' }))
    expect(screen.getByText('Identify the receptor.')).toBeVisible()
    expect(localStorage.setItem).not.toHaveBeenCalled()
  })

  it('runs the 49-question 2026 import without chapter membership and shows help after submission', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-30T21:00:00-05:00'))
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
      mockOnlyPapers={[{ year: 2026, questions }]}
      studentId="mock-import-test"
    />)

    const today = await screen.findByRole('region', { name: '2026 USABO Open' })
    expect(within(today).getByText('Suggested next paper')).toBeVisible()
    await user.click(within(today).getByRole('button', { name: 'Open paper' }))
    expect(screen.getByText(/Practice on Dec 30/)).toBeVisible()
    expect(screen.getByText(/Question 50 missing/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    expect(screen.getByText('A mock-only prompt')).toBeVisible()
    expect(screen.queryByText('A mock-only hint')).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Choice one/ }))
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(within(screen.getByRole('region', { name: 'Confirm exam submission' })).getByRole('button', { name: /^Submit exam/ }))

    expect(screen.getByRole('heading', { name: '2026 USABO Open results' })).toBeVisible()
    expect(screen.getByText(/1 fully correct · 48 unanswered/)).toBeVisible()
    expect(screen.getByText('Track which end of the mouse size distribution survives.')).toBeVisible()
    expect(screen.getByText('Try it mentally')).toBeVisible()
    expect(screen.queryByText('Show hints')).not.toBeInTheDocument()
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
  const bank = Array.from({ length: 50 }, (_, index) => question('2019-Q' + String(index + 1).padStart(2, '0')))
  bank[0] = question('2019-Q01', { choices, correctChoiceIds: [], promptMarkdown: 'Each correct response is valued at 0.25 points.' })
  render(<StudentStudyWorkspace chapters={[{ ...mockChapters[0], officialQuestions: bank }]}
    studentId="mock-score-regression" initialStudyArea="mock" initialMockId="2019" />)
  await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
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
  expect(screen.getByRole('heading', { name: '2019 USABO Open results' })).toBeVisible()
  const resultNav = within(screen.getByRole('navigation', { name: 'Result question navigation' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
  await user.click(resultNav.getByRole('button', { name: 'Next to review' }))
  expect(screen.getByRole('heading', { name: 'Question 3' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Next flagged' }))
  await user.click(resultNav.getByRole('button', { name: 'Previous' }))
  expect(screen.getByRole('heading', { name: 'Question 1' })).toHaveFocus()
  expect(screen.getByText('All false')).toBeVisible()
  expect(screen.getAllByText(/You marked false · Key false · 0.25 point/)).toHaveLength(4)
  await user.click(within(screen.getByRole('complementary', { name: 'Answer breakdown' })).getByRole('button', { name: /Question 1,/ }))
  await user.click(resultNav.getByRole('button', { name: 'Next to review' }))
  expect(screen.getByRole('heading', { name: 'Question 2' })).toHaveFocus()
  expect(within(screen.getByRole('region', { name: 'Answer explanation' })).getByText('Unanswered')).toBeVisible()
})

it('shows a retryable storage error without starting an attempt until it can be saved', async () => {
  const user = userEvent.setup()
  const setItem = vi.fn(() => { throw new Error('Storage quota') })
  vi.stubGlobal('localStorage', { getItem: vi.fn(() => null), setItem })
  const bank = Array.from({ length: 50 }, (_, index) => question('2022-Q' + String(index + 1).padStart(2, '0')))
  render(<StudentStudyWorkspace chapters={[{ ...mockChapters[0], officialQuestions: bank }]}
    studentId="mock-storage-regression" initialStudyArea="mock" initialMockId="2022" />)
  await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
  expect(setItem).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('alert')).toHaveTextContent('The browser could not save this change.')
  expect(screen.queryByRole('timer')).toBeNull()
  expect(screen.getByRole('button', { name: 'Start 50-minute mock' })).toBeEnabled()
})

describe('SpringLight mock workspace', () => {
  function expectPracticeLocked(chosen: string, other: string) {
    const review = within(screen.getByRole('region', { name: 'Answer explanation' }))
    expect(review.getByRole('button', { name: chosen, pressed: true })).toBeDisabled()
    expect(review.getByRole('button', { name: other, pressed: false })).toBeDisabled()
    expect(screen.getByRole('article')).not.toHaveTextContent(/\bretry\b|try again|second try/i)
    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.queryByRole('checkbox')).toBeNull()
  }

  it('keeps a timed semifinal separate from the same year’s Open across reloads and reviews partial credit', async () => {
    const open = { startedAt: 42, answers: { '2020-Q01': ['e'] }, currentQuestionId: '2020-Q01', flagged: [] }
    let raw = JSON.stringify({ 2020: open })
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => key.includes('openMocks') ? raw : null,
      setItem: (_key: string, value: string) => { raw = value },
    })
    const clock = vi.spyOn(Date, 'now').mockReturnValue(100_000)
    const user = userEvent.setup()
    const mount = () => render(<StudentStudyWorkspace chapters={mockChapters} studentId="timed" initialStudyArea="mock" initialMockId="semi-2020" />)
    const { unmount } = mount()
    await user.click(await screen.findByRole('button', { name: 'Start 90-minute mock' }))
    expect(screen.getByRole('timer')).toHaveTextContent('90:00')
    expect(screen.queryByRole('link', { name: 'View class answer key' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Question 9, unanswered' }))
    await user.click(screen.getByRole('checkbox', { name: /D Production of autoantibodies/ }))
    unmount()
    clock.mockReturnValue(100_000 + 60 * 60_000)
    const resumed = mount()
    expect(screen.getByRole('timer')).toHaveTextContent('30:00')
    expect(screen.getByRole('checkbox', { name: /D Production of autoantibodies/ })).toBeChecked()
    clock.mockReturnValue(100_000 + 90 * 60_000)
    act(() => fireEvent(window, new Event('focus')))
    expect(screen.getByText('1.05')).toBeVisible()
    expect(screen.getByText('/ 150 points')).toBeVisible()
    expect(screen.getByText('Answer key')).toBeVisible()
    expect(screen.getByText('Concept review · Animal physiology')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Question 9, missed' }))
    expect(screen.getByText('1.05 / 1.5 points')).toBeVisible()
    expect(screen.getByRole('list', { name: 'Exam choices' })).toHaveTextContent('Production of autoantibodies')
    await user.click(screen.getByRole('button', { name: 'It falls' }))
    expect(screen.getByText('Incorrect.')).toBeVisible()
    expect(screen.getByText(/Lower T4 weakens negative feedback/)).toBeVisible()
    expectPracticeLocked('It falls', 'It rises')
    resumed.unmount()
    mount()
    await user.click(screen.getByRole('button', { name: 'Question 9, missed' }))
    expectPracticeLocked('It falls', 'It rises')
    expect(screen.getByText('Your choice').closest('li')).toHaveTextContent('Production of autoantibodies')
    expect(screen.getByText('Answer key').parentElement).toHaveTextContent('B, D')
    expect(screen.getByText(/Selenium supports conversion/)).toBeVisible()
    expect(screen.getByText('1.05 / 1.5 points')).toBeVisible()
    expect(parseMockAttempts(raw)['semi-2020']!.answers['semi-2020-Q09']).toEqual(['d'])
    expect(parseMockAttempts(raw)['semi-2020']!.review!['semi-2020-Q09']!.transfer).toEqual([1])
    await user.click(screen.getByRole('button', { name: 'Ask in class' }))
    expect(screen.getByRole('button', { name: 'Question 9, missed, ask in class' })).toHaveAccessibleDescription('Review complete')
    expect(JSON.parse(raw)['2020']).toEqual(open)
  })

  it('keeps older Opens out of mock links and scores the original without exposing the explanation early', async () => {
    const user = userEvent.setup()
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    })
    render(<StudentStudyWorkspace chapters={mockChapters} studentId="original" initialStudyArea="mock" initialMockId="2017" />)
    expect(await screen.findByRole('heading', { name: 'Mock exam plan' })).toBeVisible()
    expect(screen.queryByText(/201[4-7] USABO/)).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Open paper for BioBloom original B' }))
    await user.click(screen.getByRole('button', { name: 'Start 50-minute mock' }))
    expect(window.location.search).toBe('?study=mock&paper=original-b')
    const figure = screen.getByRole('img')
    expect(figure).toHaveAttribute('src', '/mocks/pores.svg')
    expect(screen.queryByText(/The recessed pore/)).toBeNull()
    await user.click(screen.getByRole('radio', { name: /sheltered layer/ }))
    expect(screen.getByRole('img')).toBe(figure)
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(screen.getByRole('button', { name: 'Submit exam' }))
    expect(screen.getByText(/1 fully correct · 49 unanswered/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Question 1, correct' }))
    expect(screen.getByText(/The recessed pore/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'All mock exams' }))
    expect(window.location.search).toBe('?study=mock')
    expect(screen.getByText('1 / 50 points · 49 to review')).toBeVisible()
  })

  it('keeps measured values and the new edition through submission and map navigation', async () => {
    const user = userEvent.setup()
    let stored: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => stored, setItem: (_: string, value: string) => { stored = value },
    })
    render(<StudentStudyWorkspace chapters={mockChapters} studentId="read-graph" initialStudyArea="mock" initialMockId="original-e" />)
    await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
    await user.click(screen.getByRole('button', { name: 'Question 33, unanswered' }))
    const plot = () => screen.getByRole('figure', { name: 'Initial uptake rate (units)' })
    expect(plot()).toHaveTextContent('4 mMSolute uptake 30')
    expect(screen.queryByText('Worked solution')).toBeNull()
    await user.click(screen.getAllByRole('radio')[1]!)
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(screen.getByRole('button', { name: 'Submit exam' }))
    expect(plot()).toHaveTextContent('8 mMSolute uptake 40')
    expect(screen.getByText('You chose B')).toBeVisible()
    expect(screen.getByText('Answer A')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Question 2, unanswered' }))
    expect(screen.queryByText('You chose B')).toBeNull()
  })

  it('keeps the dive table visible and explains the chosen distractor only after submission', async () => {
    const user = userEvent.setup()
    let stored: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => stored, setItem: (_: string, value: string) => { stored = value },
    })
    render(<StudentStudyWorkspace chapters={mockChapters} studentId="read-table" initialStudyArea="mock" initialMockId="original-m" />)
    await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
    await user.click(screen.getByRole('button', { name: 'Question 30, unanswered' }))
    expect(screen.getByRole('columnheader', { name: 'Brain share of output' })).toBeVisible()
    expect(screen.getByRole('cell', { name: '20%' })).toBeVisible()
    await user.click(screen.getByRole('radio', { name: /It doubles to 800/ }))
    expect(screen.queryByText(/Doubling the share would/)).toBeNull()
    expect(screen.queryByText(/The brain receives 10%/)).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(screen.getByRole('button', { name: 'Submit exam' }))
    expect(screen.getByRole('cell', { name: '20%' })).toBeVisible()
    expect(screen.getByText('You chose A')).toBeVisible()
    expect(screen.getByText('Answer E')).toBeVisible()
    expect(screen.getByText(/Doubling the share would/)).toBeVisible()
    expect(screen.getByText(/The brain receives 10%/)).toBeVisible()
    expect(screen.queryByRole('radio', { name: /It doubles to 800/ })).toBeNull()
  })

  it('shows the final saved follow-up choice from a legacy review without reopening it', async () => {
    const id = 'legacy-review'
    const paper = buildMockPlan(buildOpenMockPapers([])).find(p => p.id === 'original-a')!
    const item = paper.previousQuestions![0]!
    const [, options, correct] = item.lesson!.transfer
    updateMockAttempt(id, paper.id, () => ({
      startedAt: 1, submittedAt: 2, answers: {}, currentQuestionId: item.id, flagged: [],
      review: { [item.id]: { transfer: [1 - correct, correct], retries: [] } },
    }))
    render(<StudentStudyWorkspace chapters={mockChapters} studentId={id}
      initialStudyArea="mock" initialMockId={paper.id} />)
    expect(await screen.findByText('Correct.')).toBeVisible()
    expectPracticeLocked(options[correct], options[1 - correct]!)
  })

  it('keeps the timed answer and solution visible after one practice choice and reload', async () => {
    const user = userEvent.setup()
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    })
    const mount = () => render(<StudentStudyWorkspace chapters={mockChapters} studentId="original-review"
      initialStudyArea="mock" initialMockId="original-a" />)
    const read = () => parseMockAttempts(saved.get('biobloom.openMocks.v1.original-review')!)['original-a']!
    const click = (name: string) => user.click(screen.getByRole('button', { name }))
    const { unmount } = mount()
    await user.click(await screen.findByRole('button', { name: 'Start 50-minute mock' }))
    await user.click(screen.getByRole('radio', { name: /A disulfide bridge/ }))
    expect(screen.queryByRole('button', { name: 'Neutral Gln' })).toBeNull()
    await click('Finish exam')
    await click('Submit exam')
    const timed = read()
    expect(timed.edition).toBe('original-2027')
    expect(screen.getByText('Concept review · Cell biology')).toBeVisible()
    const expectTimedResult = () => {
      const comparison = within(screen.getByRole('region', { name: 'Answer explanation' }))
      expect(comparison.getByText('0 / 1 point')).toBeVisible()
      expect(comparison.getByText('Worked solution')).toBeVisible()
      expect(comparison.getByText('Answer B').parentElement).toHaveTextContent('An ionic attraction')
      expect(comparison.getByText('You chose A').parentElement).toHaveTextContent('Neither aspartate nor lysine supplies a thiol')
    }
    expectTimedResult()
    await click('Neutral Gln')
    expect(screen.getByText('Incorrect.')).toBeVisible()
    expect(screen.getByText(/Glutamine has a neutral side chain/)).toBeVisible()
    expectPracticeLocked('Neutral Gln', 'Ionized Asp')
    expectTimedResult()
    unmount()
    mount()
    expectPracticeLocked('Neutral Gln', 'Ionized Asp')
    expect(screen.getByText('Incorrect.')).toBeVisible()
    expect(screen.getByText(/Glutamine has a neutral side chain/)).toBeVisible()
    expectTimedResult()
    expect(screen.getByText(/50 left to review/)).toBeVisible()
    await click('Got it')
    expect(screen.getByText(/49 left to review/)).toBeVisible()
    const { review, ...unchanged } = read()
    expect(unchanged).toEqual(timed)
    expect(review?.['original-a-Q01']).toMatchObject({ transfer: [1], reflection: 'got-it' })
    expect(screen.getByRole('heading', { name: 'Question 2' })).toBeVisible()
    expect(screen.getByText('Worked solution')).toBeVisible()
    await click('December review')
    await click('Mock review')
    expect(await screen.findByText('49 left to review')).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Open exam for 2024 Semifinal' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Resume review for BioBloom original A' }))
      .toHaveAttribute('href', '/?study=mock&paper=original-a')
  })

  it('shows illustrated options and the 2023 Q101 split passage without a PDF', async () => {
    const user = userEvent.setup()
    let raw: string | null = null
    vi.stubGlobal('localStorage', {
      getItem: () => raw, setItem: (_: string, value: string) => { raw = value },
    })
    render(<StudentStudyWorkspace chapters={mockChapters} studentId="split" initialStudyArea="mock" initialMockId="semi-2023" />)
    await user.click(await screen.findByRole('button', { name: 'Start 120-minute mock' }))
    expect(screen.getByText(/GLA domain/)).toBeVisible()
    for (const option of screen.getAllByRole('radio')) {
      expect(option.closest('label')?.querySelector('img')).toHaveAttribute('src', expect.stringContaining('/mocks/semifinals/'))
    }
    expect(screen.queryByText('Answer key')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Question 6, unanswered' }))
    expect(screen.getAllByRole('radio').map(input => input.closest('label')?.querySelector('.prepChoiceText')?.textContent))
      .toEqual(['-2.', '-1.', '0.', '1.', '2.'])
    await user.click(screen.getByRole('button', { name: 'Question 101, unanswered' }))
    expect(screen.getByText(/cheater and co-operator/)).toBeVisible()
    expect(screen.getByRole('img')).toHaveAttribute('src', '/mocks/semifinals/23-35-1.webp')
    expect(screen.getByText(/cheaters go extinct/)).toBeVisible()
    expect(screen.queryByRole('link', { name: /Open file|Continue in file/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Question 121, unanswered' }))
    await user.click(screen.getByRole('button', { name: 'Record all false' }))
    await user.click(screen.getByRole('button', { name: 'Finish exam' }))
    await user.click(screen.getByRole('button', { name: 'Submit exam' }))
    expect(screen.getByText('0.6')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Question 121, missed' }))
    expect(screen.getByText('0.6 / 1 point')).toBeVisible()
    expect(screen.getByText('F · T · F · F')).toBeVisible()
    expect(screen.getByText('B · You marked false')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Calcium' }))
    expectPracticeLocked('Calcium', 'Sodium')
    expect(screen.getByText('Correct.')).toBeVisible()
    expect(screen.getByText(/Calcium’s electrochemical gradient nearly vanishes/)).toBeVisible()
    expect(screen.getByText('F · T · F · F')).toBeVisible()
    expect(screen.getByText('B · You marked false')).toBeVisible()
    const attempt = parseMockAttempts(raw!)['semi-2023']!
    expect(attempt.answers['semi-2023-Q121']).toEqual([])
    expect(attempt.review!['semi-2023-Q121']!.transfer).toEqual([0])
    expect(screen.getByText('0.6 / 1 point')).toBeVisible()
    expect(screen.queryByText(/0.25 point/)).toBeNull()
  })

  it('saves 2025 written responses, hides solutions until submission and marks provisional answers', async () => {
    const user = userEvent.setup()
    let raw: string | null = null
    vi.stubGlobal('localStorage', { getItem: () => raw, setItem: (_: string, value: string) => { raw = value } })
    const click = (name: string) => user.click(screen.getByRole('button', { name }))
    const mount = () => render(<StudentStudyWorkspace chapters={mockChapters} studentId="exam" initialStudyArea="mock" initialMockId="semi-2025" />)
    const { unmount } = mount()
    expect(await screen.findByText(/no published key/)).toBeVisible()
    await click('Start 120-minute mock')
    expect(screen.getByText(/60s subunit/)).toBeVisible()
    expect(screen.getByRole('radio', { name: /C RNA polymerase III/ })).toBeVisible()
    expect(screen.queryByText(/Polymerase I makes/)).toBeNull()
    await user.keyboard('e')
    await click('Question 21b, unanswered')
    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    await click('Question 62, unanswered')
    await click('Record all false')
    await click('Question C1, unanswered')
    await user.type(screen.getByRole('textbox'), 'A{Enter}B')
    expect(screen.queryByText(/Ketoacids lower/)).toBeNull()
    unmount()
    mount()
    expect(screen.getByRole('textbox')).toHaveValue('A\nB')
    await click('Finish exam')
    await click('Submit exam')
    expect(screen.getByText('/ 98 points')).toBeVisible()
    await click('Question 1, correct')
    expect(screen.getByText(/Polymerase I makes/)).toBeVisible()
    expect(screen.getByText('BioBloom suggestion')).toBeVisible()
    await click('Question 57, unanswered')
    expect(screen.getByText('No unambiguous choice')).toBeVisible()
    await click('Question C1, unscored')
    expect(screen.getByText(/Ketoacids lower/)).toBeVisible()
    expect(screen.getByText('A B').textContent).toBe('A\nB')
    expect(screen.queryByRole('button', { name: 'Mark reviewed' })).toBeNull()
    await click('Yes')
    expectPracticeLocked('Yes', 'No')
    expect(screen.getByText('Incorrect.')).toBeVisible()
    expect(screen.getByText(/A rate needs a change over time/)).toBeVisible()
    await click('Mark reviewed')
    expect(screen.getByText('Reviewed · Unscored')).toBeVisible()
    expect(screen.getByText('A B').textContent).toBe('A\nB')
    expect(screen.getByText(/Ketoacids lower/)).toBeVisible()
    expect(parseMockAttempts(raw!)['semi-2025']!.review!['semi-2025-QC1']!.selfReviewed).toBe(true)
    expect(screen.queryByRole('textbox')).toBeNull()
    await click('All mock exams')
    expect(screen.queryByRole('heading', { name: '2025 Semifinal' })).toBeNull()
    expect(parseMockAttempts(raw!)['semi-2025']!.submittedAt).toBeDefined()
  })

  it('undoes an empty start even after timeout without touching other attempts or newer responses', async () => {
    const user = userEvent.setup()
    const empty = { startedAt: 42, currentQuestionId: '2025-Q01', answers: {}, flagged: [] }
    const others = {
      'semi-2025': { ...empty, answers: { 'semi-2025-Q62': [] } },
      2021: { ...empty, submittedAt: 43 },
      2022: { ...empty, flagged: ['2022-Q01'] },
    }
    let raw = JSON.stringify({ ...others, 2025: empty })
    vi.stubGlobal('localStorage', { getItem: () => raw, setItem: (_: string, value: string) => { raw = value } })
    const mount = () => render(<StudentStudyWorkspace chapters={mockChapters} studentId="undo" initialStudyArea="mock" />)
    const { unmount } = mount()
    expect(await screen.findAllByRole('button', { name: /Undo empty start/ })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Undo empty start for 2025 USABO Open' }))
    expect(JSON.parse(raw)).toEqual(others)
    unmount()
    mount()
    expect(screen.queryByRole('button', { name: /Undo empty start/ })).toBeNull()
    for (const id of Object.keys(others)) updateMockAttempt('undo', id, () => null)
    expect(JSON.parse(raw)).toEqual(others)
  })

  it('preserves old editions without grading them against revised questions', () => {
    const old = { startedAt: 42, answers: {}, currentQuestionId: 'original-c-Q01', flagged: [] }
    let raw = JSON.stringify({ 'original-c': old, 2019: old, 2020: old })
    vi.stubGlobal('localStorage', {
      getItem: () => raw, setItem: (_: string, value: string) => { raw = value },
    })
    expect(parseMockAttempts(raw)).toEqual({ 2020: old })
    updateMockAttempt('editions', 'original-c', (saved) => {
      expect(saved).toBeUndefined()
      return { ...old, startedAt: 102 }
    })
    expect(JSON.parse(raw)['original-c']).toEqual(old)
    expect(parseMockAttempts(raw)['original-c']?.startedAt).toBe(102)
  })
})
