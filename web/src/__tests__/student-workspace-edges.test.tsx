import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import type { ChapterDetail, StudyQuestion } from '@/lib/study/types'

const fetchMock = vi.fn()

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe('student workspace edge behavior', () => {
  it('shows an empty content state when no chapters are loaded', () => {
    render(<StudentStudyWorkspace chapters={[]} studentId="student-demo" />)

    expect(screen.getByRole('heading', { name: 'No study content loaded' })).toBeInTheDocument()
    expect(screen.getByText(/Run migrations and import Markdown content/)).toBeInTheDocument()
  })

  it('can show a dashboard row for an imported chapter before questions are available', () => {
    render(
      <StudentStudyWorkspace
        chapters={[
          {
            authoredQuestions: [],
            concepts: [],
            essentials: [],
            focus: 'Pending import.',
            id: 'ch00',
            number: 0,
            officialQuestions: [],
            progress: {
              authoredAnswered: 0,
              authoredTotal: 0,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
            title: 'Pending Chapter',
          },
        ]}
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Chapter 0.*0 \/ 0 submitted.*Not started/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Chapter 0' })).toBeDisabled()
  })

  it('shows the empty content state when a question URL points to an empty chapter', () => {
    render(
      <StudentStudyWorkspace
        chapters={[
          {
            authoredQuestions: [],
            concepts: [],
            essentials: [],
            focus: 'Pending import.',
            id: 'ch00',
            number: 0,
            officialQuestions: [],
            progress: {
              authoredAnswered: 0,
              authoredTotal: 0,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
            title: 'Pending Chapter',
          },
        ]}
        initialChapterId="ch00"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'No study content loaded' })).toBeInTheDocument()
  })

  it('renders official USABO questions with the official label', async () => {
    const officialQuestion: StudyQuestion = {
      ...singleAnswerQuestion(),
      id: '2012-Q03',
      kind: 'official',
      title: '2012-Q03',
    }

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(officialQuestion)]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    expect(screen.getByText('USABO')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /USABO question 1:/ })).toBeInTheDocument()
  })

  it('updates elapsed time on the practice timer interval', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-29T12:10:00.000Z'))
    const attemptedQuestion: StudyQuestion = {
      ...singleAnswerQuestion(),
      latestAttempt: {
        attemptNumber: 1,
        id: 1,
        isCorrect: false,
        questionId: 'edge-Q001',
        selectedChoiceIds: ['b'],
        submittedAt: '2026-05-29T12:00:00.000Z',
      },
    }
    const nextQuestion: StudyQuestion = {
      ...singleAnswerQuestion(),
      id: 'edge-Q002',
      title: 'edge-Q002',
    }

    try {
      render(
        <StudentStudyWorkspace
          chapters={[
            {
              ...chapterForQuestion(attemptedQuestion),
              authoredQuestions: [attemptedQuestion, nextQuestion],
              progress: {
                authoredAnswered: 1,
                authoredTotal: 2,
                officialAnswered: 0,
                officialTotal: 0,
                wrongQueueCount: 1,
              },
            },
          ]}
          initialChapterId="ch99"
          studentId="student-demo"
        />,
      )

      expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('10 min 0 sec')

      act(() => {
        vi.setSystemTime(new Date('2026-05-29T13:00:00.000Z'))
        vi.advanceTimersByTime(30_000)
      })

      expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('1 h 0 min 30 sec')
    } finally {
      vi.useRealTimers()
    }
  })

  it('supports selecting and unselecting choices for multi-answer questions', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(multiAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: /Alpha/ }))
    await user.click(screen.getByRole('checkbox', { name: /Beta/ }))
    await user.click(screen.getByRole('checkbox', { name: /Alpha/ }))

    expect(screen.getByRole('checkbox', { name: /Alpha/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Beta/ })).toBeChecked()
  })

  it('shows server policy conflicts without creating a local fallback attempt', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      json: async () => ({}),
      ok: false,
      status: 409,
    })

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Alpha/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByText('This attempt is not available yet.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Not yet' })).not.toBeInTheDocument()
  })

  it('uses the server attempt result when submission succeeds', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      json: async () => ({
        attemptNumber: 1,
        id: 7,
        isCorrect: true,
        questionId: 'edge-Q001',
        selectedChoiceIds: ['a'],
        submittedAt: '2026-05-29T15:30:00.000Z',
      }),
      ok: true,
      status: 200,
    })

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Alpha/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByRole('heading', { name: 'Correct' })).toBeInTheDocument()
    const [, requestInit] = fetchMock.mock.calls[0]
    expect(requestInit).toMatchObject({
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    expect(JSON.parse(requestInit.body)).toEqual({
      practiceMode: 'initial',
      questionId: 'edge-Q001',
      selectedChoiceIds: ['a'],
      studentId: 'student-demo',
    })
  })

  it('renders full analysis without optional answer, read-more, or empty sections', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      json: async () => ({
        attemptNumber: 1,
        id: 8,
        isCorrect: true,
        questionId: 'edge-Q001',
        selectedChoiceIds: ['a'],
        submittedAt: '2026-05-29T15:35:00.000Z',
      }),
      ok: true,
      status: 200,
    })
    const sparseQuestion: StudyQuestion = {
      ...singleAnswerQuestion(),
      analysis: {
        gapCheck: [],
        memoryHooks: [],
        optionAnalysis: [],
        reasoningWalkthrough: ['Use the rule.'],
        tryItYourself: [],
        whatYouNeedToKnow: ['Alpha is the target.'],
        whyThisQuestionIsHard: [],
      },
      explanation: {
        answer: '',
        coreRule: 'Choose alpha.',
        plainWords: 'Alpha is the target.',
        readMore: [],
      },
    }

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(sparseQuestion)]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Alpha/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByRole('heading', { name: 'Correct' })).toBeInTheDocument()
    expect(screen.getByRole('tabpanel', { name: 'What you need to know' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Memory hooks' })).not.toBeInTheDocument()
    expect(screen.queryByText('Read more')).not.toBeInTheDocument()
  })

  it('shows a submission error when an unexpected server error occurs', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'database offline',
    })

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Beta/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByText('database offline')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Not yet' })).not.toBeInTheDocument()
  })

  it('shows a fallback error message when submission throws a non-Error value', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockRejectedValue('connection reset')

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Alpha/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByText('Could not submit answer. Please try again.')).toBeInTheDocument()
  })

  it('falls back to local grading when the server is not configured for postgres', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'PostgreSQL data source is not configured.' }),
    })

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Beta/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(await screen.findByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Show hint/ })).not.toBeInTheDocument()
  })

})

function chapterForQuestion(question: StudyQuestion): ChapterDetail {
  return {
    authoredQuestions: [question],
    concepts: [],
    essentials: [],
    focus: 'Coverage edge cases.',
    id: 'ch99',
    number: 99,
    officialQuestions: [],
    progress: {
      authoredAnswered: 0,
      authoredTotal: 1,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: 0,
    },
    title: 'Coverage Edge Cases',
  }
}

function singleAnswerQuestion(): StudyQuestion {
  return questionBase(['a'])
}

function multiAnswerQuestion(): StudyQuestion {
  return questionBase(['a', 'b'])
}

function questionBase(correctChoiceIds: string[]): StudyQuestion {
  return {
    analysis: {
      gapCheck: ['Review the matching concept.'],
      memoryHooks: ['Alpha before beta.'],
      optionAnalysis: ['A is correct.'],
      reasoningWalkthrough: ['Identify the correct choices.'],
      tryItYourself: ['Try the rule on a new example.'],
      whatYouNeedToKnow: ['Use the prompt.'],
      whyThisQuestionIsHard: ['Distractors are similar.'],
    },
    choices: [
      { id: 'a', label: 'A', markdown: 'Alpha', text: 'Alpha' },
      { id: 'b', label: 'B', markdown: 'Beta', text: 'Beta' },
    ],
    conceptIds: ['edge/concept'],
    correctChoiceIds,
    difficulty: 'foundation',
    explanation: {
      answer: 'Alpha',
      coreRule: 'Choose alpha.',
      plainWords: 'Alpha is the target.',
      readMore: [],
    },
    hints: [],
    id: 'edge-Q001',
    kind: 'authored',
    prompt: 'Pick the matching choices.',
    promptMarkdown: 'Pick the matching choices.',
    title: 'edge-Q001',
  }
}
