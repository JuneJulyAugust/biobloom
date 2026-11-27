import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import type { ChapterDetail, ChapterStudyGuide, QuestionAttempt, StudyQuestion } from '@/lib/study/types'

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

  it('keeps the chapter study guide out of the practice controls', () => {
    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion(), studyGuide())]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: /^Question 1 of / })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Study guide/ })).not.toBeInTheDocument()
  })

  it('opens a specific concept from the study-guide URL', () => {
    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion(), studyGuide())]}
        initialChapterId="ch99"
        initialGuideId="ch99/beta-concept"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Chapter 99 Study Guide' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Concepts' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'Beta Concept' })).toHaveClass('active')
    expect(screen.getByRole('heading', { name: 'Beta Concept' })).toBeInTheDocument()
    expect(screen.getAllByText('Beta distractors look tempting.').length).toBeGreaterThan(0)
  })

  it('opens the selected chapter study guide and ignores invalid guide identifiers', async () => {
    const user = userEvent.setup()
    const invalidGuideIdGuide = studyGuide()

    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...chapterForQuestion(singleAnswerQuestion(), studyGuide()),
            id: 'ch99',
            number: 99,
          },
          {
            ...chapterForQuestion(singleAnswerQuestion(), {
              ...invalidGuideIdGuide,
              essentials: {
                ...invalidGuideIdGuide.essentials,
                id: '',
              },
            }),
            id: 'ch98',
            number: 98,
            title: 'Invalid study guide chapter',
            focus: 'Invalid guide identifier.',
          },
        ]}
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Study guide Chapter 99' }))
    expect(screen.getByRole('heading', { name: 'Chapter 99 Study Guide' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All chapters' }))
    const invalidGuideButton = screen.getByRole('button', { name: 'Study guide Chapter 98' })
    expect(invalidGuideButton).not.toBeDisabled()
    await user.click(invalidGuideButton)

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
  })

  it('renders empty elapsed time when completion timestamps are missing', () => {
    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...chapterForQuestion({
              ...singleAnswerQuestion(),
              latestAttempt: {
                attemptNumber: 1,
                id: 1,
                isCorrect: true,
                questionId: 'edge-Q001',
                selectedChoiceIds: ['a'],
                submittedAt: '',
              } as QuestionAttempt,
            }),
            id: 'ch99',
            number: 99,
            progress: {
              authoredAnswered: 1,
              authoredTotal: 1,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
          },
        ]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('Finished in Not started')
  })

  it('updates the rendered study-guide document when the guide route remounts the workspace', () => {
    const chapter = chapterForQuestion(singleAnswerQuestion(), studyGuide())
    const { rerender } = render(
      <StudentStudyWorkspace
        chapters={[chapter]}
        initialChapterId="ch99"
        initialGuideId="ch99/essentials"
        key="ch99/essentials"
        studentId="student-demo"
      />,
    )

    expect(screen.getAllByRole('heading', { name: 'Essential Rules' }).length).toBeGreaterThan(0)

    rerender(
      <StudentStudyWorkspace
        chapters={[chapter]}
        initialChapterId="ch99"
        initialGuideId="ch99/beta-concept"
        key="ch99/beta-concept"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('tab', { name: 'Concepts' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'Beta Concept' })).toHaveClass('active')
    expect(screen.getByRole('heading', { name: 'Beta Concept' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Essential Rules' })).not.toBeInTheDocument()
  })

  it('shows a no-guide placeholder when a chapter has an empty study guide', () => {
    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...chapterForQuestion(singleAnswerQuestion()),
            id: 'ch99-empty',
            number: 99,
            title: 'Empty Guide Chapter',
            focus: 'No guide yet.',
          },
        ]}
        initialChapterId="ch99-empty"
        initialGuideId="ch99-empty/essentials"
        studentId="student-demo"
      />,
    )

    expect(
      screen.getByText('No study-guide content is available for this chapter yet.'),
    ).toBeInTheDocument()
  })

  it('renders a study-guide button without document summary text', () => {
    const essentialsGuide = studyGuide().essentials

    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...chapterForQuestion(singleAnswerQuestion(), {
              ...studyGuide(),
              essentials: {
                ...essentialsGuide,
                summary: '',
              },
            }),
            id: 'ch99',
            number: 99,
          },
        ]}
        initialChapterId="ch99"
        initialGuideId="ch99/essentials"
        studentId="student-demo"
      />,
    )

    const essentialsButton = screen.getByRole('button', { name: 'Essential Rules' })
    expect(within(essentialsButton).queryByText('Alpha controls the result.')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Essential Rules' })).toBeInTheDocument()
  })

  it('links bare study-guide misconception references to the chapter guide', () => {
    const guide = studyGuide()

    render(
      <StudentStudyWorkspace
        chapters={[
          chapterForQuestion(singleAnswerQuestion(), {
            ...guide,
            essentials: {
              ...guide.essentials,
              markdown:
                '# Essential Rules\n\n## Common traps\n- Confusing beta and alpha — see ../misconceptions#beta-confusion. Compare [linked trap](../misconceptions.md#linked-trap). Review concepts/alpha-concept. Same [document](.). Leave [missing trap](../missing#missing-trap) alone. ([beta concept](/?chapter=ch99&guide=ch99%2Fbeta-concept)).',
            },
          }),
        ]}
        initialChapterId="ch99"
        initialGuideId="ch99/essentials"
        studentId="student-demo"
      />,
    )

    const misconceptionLink = screen.getByRole('link', { name: 'beta confusion' })
    const linkedTrapLink = screen.getByRole('link', { name: 'linked trap' })
    const alphaConceptLink = screen.getByRole('link', { name: 'alpha concept' })
    const sameDocumentLink = screen.getByRole('link', { name: 'document' })
    const missingTrapLink = screen.getByRole('link', { name: 'missing trap' })
    const conceptLink = screen.getByRole('link', { name: 'beta concept' })

    expect(misconceptionLink).toHaveAttribute(
      'href',
      '/?chapter=ch99&guide=ch99%2Fmisconceptions#beta-confusion',
    )
    expect(linkedTrapLink).toHaveAttribute(
      'href',
      '/?chapter=ch99&guide=ch99%2Fmisconceptions#linked-trap',
    )
    expect(alphaConceptLink).toHaveAttribute('href', '/?chapter=ch99&guide=ch99%2Falpha-concept')
    expect(sameDocumentLink).toHaveAttribute('href', '/?chapter=ch99&guide=ch99%2Fessentials')
    expect(missingTrapLink).toHaveAttribute('href', '../missing#missing-trap')
    expect(conceptLink).toHaveAttribute('href', '/?chapter=ch99&guide=ch99%2Fbeta-concept')
  })

  it('selects dashboard chapter without question ids without switching view', async () => {
    const user = userEvent.setup()
    const malformedChapter = {
      ...chapterForQuestion({
        ...singleAnswerQuestion(),
        id: '',
      }),
      id: 'ch99',
      number: 99,
      title: 'Malformed Chapter',
      focus: 'Missing question id.',
      progress: {
        ...chapterForQuestion(singleAnswerQuestion()).progress,
        authoredTotal: 1,
      },
    }

    render(
      <StudentStudyWorkspace
        chapters={[malformedChapter]}
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Start Chapter 99' }))

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
  })

  it('reports no wrong questions waiting when review is unlocked but the chapter is correct', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...chapterForQuestion(singleAnswerQuestion()),
            authoredQuestions: [
              {
                ...singleAnswerQuestion(),
                latestAttempt: {
                  attemptNumber: 1,
                  id: 1,
                  isCorrect: true,
                  questionId: 'edge-Q001',
                  selectedChoiceIds: ['a'],
                  submittedAt: '2026-05-29T12:00:00.000Z',
                } as QuestionAttempt,
              },
            ],
          },
        ]}
        initialChapterId="ch99"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    expect(screen.getByText('No wrong questions are waiting for review.')).toBeInTheDocument()
  })

  it('navigates between study guide sections and documents', async () => {
    const user = userEvent.setup()

    render(
      <StudentStudyWorkspace
        chapters={[chapterForQuestion(singleAnswerQuestion(), studyGuide())]}
        initialChapterId="ch99"
        initialGuideId="ch99/essentials"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('tab', { name: 'Concepts' })).toHaveAttribute('aria-selected', 'false')

    await user.click(screen.getByRole('tab', { name: 'Concepts' }))
    expect(screen.getByRole('tab', { name: 'Concepts' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'Alpha Concept' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Beta Concept' }))
    expect(screen.getByRole('heading', { name: 'Beta Concept' })).toBeInTheDocument()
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

function chapterForQuestion(question: StudyQuestion, guide?: ChapterStudyGuide): ChapterDetail {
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
    studyGuide: guide,
    title: 'Coverage Edge Cases',
  }
}

function studyGuide(): ChapterStudyGuide {
  return {
    essentials: {
      id: 'ch99/essentials',
      kind: 'essentials',
      markdown: '# Essential Rules\n\nAlpha controls the result.',
      position: 1,
      summary: 'Alpha controls the result.',
      title: 'Essential Rules',
    },
    concepts: [
      {
        id: 'ch99/alpha-concept',
        kind: 'concept',
        markdown: '## Core Idea\nAlpha is the target.',
        position: 1,
        summary: 'Alpha is the target.',
        title: 'Alpha Concept',
      },
      {
        id: 'ch99/beta-concept',
        kind: 'concept',
        markdown: '## Core Idea\nBeta distractors look tempting.',
        position: 2,
        summary: 'Beta distractors look tempting.',
        title: 'Beta Concept',
      },
    ],
    misconceptions: {
      id: 'ch99/misconceptions',
      kind: 'misconceptions',
      markdown: '# Misconceptions\n\nBeta is not correct.',
      position: 1,
      summary: 'Beta is not correct.',
      title: 'Misconceptions',
    },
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
