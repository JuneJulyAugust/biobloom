import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import type { ChapterDetail, StudyQuestion } from '@/lib/study/types'

const submittedChapter: ChapterDetail = {
  id: 'ch15',
  number: 15,
  title: 'The Chromosomal Basis of Inheritance',
  focus: 'Sex linkage.',
  progress: {
    authoredAnswered: 1,
    authoredTotal: 1,
    officialAnswered: 0,
    officialTotal: 0,
    wrongQueueCount: 1,
  },
  essentials: [],
  concepts: [],
  authoredQuestions: [
    {
      id: 'ch15-AQ001',
      kind: 'authored',
      title: 'Submitted practice question',
      prompt: 'What pattern suggests an X-linked recessive trait?',
      promptMarkdown: 'What pattern suggests an X-linked recessive trait?',
      choices: [
        {
          id: 'a',
          label: 'A',
          text: 'Affected males are much more common than affected females.',
          markdown: 'Affected males are much more common than affected females.',
        },
        {
          id: 'b',
          label: 'B',
          text: 'Affected females are much more common than affected males.',
          markdown: 'Affected females are much more common than affected males.',
        },
      ],
      correctChoiceIds: ['a'],
      conceptIds: ['ch15/sex-linked-inheritance'],
      difficulty: 'foundation',
      hints: [
        {
          title: 'Level 1',
          body: 'Compare X chromosome copy number.',
        },
        {
          title: 'Level 2',
          body: 'Look for the sex with only one X chromosome.',
        },
      ],
      explanation: {
        plainWords: 'Males have one X chromosome.',
        coreRule: 'X-linked recessive traits appear more often in males.',
        answer: 'Affected males are much more common than affected females.',
        readMore: ['Chapter 15 sex linkage section'],
      },
      analysis: {
        whatYouNeedToKnow: [
          'Allele - one version of a gene.',
          'A male has only one X chromosome.',
        ],
        memoryHooks: ['Hemizygous - one copy of an X-linked gene in a male.', 'XY means one X copy.'],
        tryItYourself: ['Predict the affected sex when the recessive allele is X-linked.'],
        whyThisQuestionIsHard: ['Dominant and recessive patterns can look similar in small families.'],
        reasoningWalkthrough: [
          'Evaluate the options:',
          'Pattern - compare affected males and females.',
          'Find the chromosome that carries the allele.',
          'A. Affected males are much more common than affected females.: keep it because this is the correct pattern.',
          'Compare the number of X chromosomes in each sex.',
          'Match the pattern to the answer choices.',
          'Check for father-to-son transmission.',
        ],
        optionAnalysis: ['A is correct because males have one X chromosome.'],
        gapCheck: ['Review X-linked inheritance before moving on.'],
      },
      latestAttempt: {
        id: 1,
        questionId: 'ch15-AQ001',
        selectedChoiceIds: ['b'],
        isCorrect: false,
        submittedAt: '2026-05-28T16:00:00.000Z',
        attemptNumber: 1,
      },
    },
  ],
  officialQuestions: [],
}

function cloneQuestion(question: StudyQuestion, id: string): StudyQuestion {
  return {
    ...question,
    id,
    latestAttempt: undefined,
  }
}

describe('submitted question state', () => {
  it('shows a guided first miss and allows one more try', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[submittedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    const submittedChoice = screen.getByRole('radio', {
      name: /Affected females are much more common/,
    })

    expect(submittedChoice).toBeChecked()
    expect(submittedChoice).toBeDisabled()
    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.getByText('In plain words')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'What you need to know' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Word roots / memory hooks' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Try it yourself' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Reasoning walkthrough' })).toBeInTheDocument()
    expect(screen.queryByText('Evaluate the options:')).not.toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Gap check' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Submit answer/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Reasoning walkthrough' }))

    expect(screen.getByText(/compare affected males and females/)).toBeInTheDocument()
    expect(screen.queryByText(/A\. Affected males/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Try again/ }))

    expect(submittedChoice).not.toBeChecked()
    expect(submittedChoice).not.toBeDisabled()
    expect(screen.queryByRole('heading', { name: 'Not yet' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Submit answer/ })).toBeInTheDocument()
  })

  it('keeps hint levels available after a wrong answer until the question is correct', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[submittedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('button', { name: /Show hint/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Show hint/ }))

    expect(screen.getByText('Level 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Show hint/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Try again/ }))

    expect(screen.getByText('Level 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Show hint/ })).toBeInTheDocument()
  })

  it('locks review after two initial wrong tries until the chapter is complete', async () => {
    const lockedChapter: ChapterDetail = {
      ...submittedChapter,
      progress: {
        ...submittedChapter.progress,
        authoredAnswered: 1,
        authoredTotal: 2,
      },
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 2,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:05:00.000Z',
            attemptNumber: 2,
          },
        },
        cloneQuestion(submittedChapter.authoredQuestions[0], 'ch15-AQ002'),
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[lockedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Marked for review' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Submit answer/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()
    expect(screen.getByText(/Submit all 2 questions to unlock wrong-question review/)).toBeInTheDocument()
  })

  it('keeps final review retry visible only after entering wrong-question review', async () => {
    const user = userEvent.setup()
    const reviewChapter: ChapterDetail = {
      ...submittedChapter,
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 3,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:10:00.000Z',
            attemptNumber: 3,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[reviewChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Marked for review' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Chapter summary/ }))
    await user.click(screen.getByRole('button', { name: /Review wrong questions/ }))

    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()
  })

  it('reveals full analysis after four wrong attempts', () => {
    const exhaustedChapter: ChapterDetail = {
      ...submittedChapter,
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 4,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:15:00.000Z',
            attemptNumber: 4,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[exhaustedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Review complete' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    expect(screen.getByText('Correct answer')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Each option' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Gap check' })).toBeInTheDocument()
  })

  it('does not spend review attempts from the last first-round question automatically', async () => {
    const user = userEvent.setup()
    const completedInitialChapter: ChapterDetail = {
      ...submittedChapter,
      progress: {
        ...submittedChapter.progress,
        authoredAnswered: 2,
        authoredTotal: 2,
      },
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 2,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:05:00.000Z',
            attemptNumber: 2,
          },
        },
        {
          ...cloneQuestion(submittedChapter.authoredQuestions[0], 'ch15-AQ002'),
          latestAttempt: {
            id: 3,
            questionId: 'ch15-AQ002',
            selectedChoiceIds: ['a'],
            isCorrect: true,
            submittedAt: '2026-05-28T16:06:00.000Z',
            attemptNumber: 1,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[completedInitialChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Marked for review' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    expect(screen.getByText(/Open chapter summary to start wrong-question review/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Chapter summary/ }))
    await user.click(screen.getByRole('button', { name: /Review wrong questions/ }))

    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()
  })

  it('uses tabbed analysis cards and highlights the correct answer only in full analysis', async () => {
    const user = userEvent.setup()
    const exhaustedChapter: ChapterDetail = {
      ...submittedChapter,
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 4,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:15:00.000Z',
            attemptNumber: 4,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[exhaustedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByLabelText('Correct answer')).toHaveTextContent(
      'A. Affected males are much more common than affected females.',
    )
    expect(screen.getByRole('tab', { name: 'What you need to know' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Each option' }))

    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()
    expect(screen.getByText('A is correct because males have one X chromosome.')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Reasoning walkthrough' }))

    expect(screen.getByText('Evaluate the options:').tagName).toBe('STRONG')
  })

  it('emphasizes analysis terms without repeating the active tab title in the card', () => {
    render(
      <StudentStudyWorkspace
        chapters={[submittedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    const activePanel = screen.getByRole('tabpanel', { name: 'What you need to know' })

    expect(within(activePanel).queryByRole('heading', { name: 'What you need to know' })).not.toBeInTheDocument()
    expect(within(activePanel).getByText('Allele').tagName).toBe('STRONG')
  })

  it('shows review attempts finished message when all wrong questions have four attempts', () => {
    const allExhaustedChapter: ChapterDetail = {
      ...submittedChapter,
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 4,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:15:00.000Z',
            attemptNumber: 4,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[allExhaustedChapter]}
        initialChapterId="ch15"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Review complete' })).toBeInTheDocument()
    expect(screen.getByText(/Four wrong tries are complete/)).toBeInTheDocument()
    // Chapter summary shows "Review attempts finished"
    expect(screen.getByRole('button', { name: 'Chapter summary' })).toBeInTheDocument()
  })

  it('enters review mode from the dashboard when a complete chapter has reviewable wrong questions', async () => {
    const user = userEvent.setup()
    const reviewReadyChapter: ChapterDetail = {
      ...submittedChapter,
      progress: {
        authoredAnswered: 2,
        authoredTotal: 2,
        officialAnswered: 0,
        officialTotal: 0,
        wrongQueueCount: 1,
      },
      authoredQuestions: [
        {
          ...submittedChapter.authoredQuestions[0],
          latestAttempt: {
            id: 2,
            questionId: 'ch15-AQ001',
            selectedChoiceIds: ['b'],
            isCorrect: false,
            submittedAt: '2026-05-28T16:05:00.000Z',
            attemptNumber: 2,
          },
        },
        {
          ...cloneQuestion(submittedChapter.authoredQuestions[0], 'ch15-AQ002'),
          latestAttempt: {
            id: 3,
            questionId: 'ch15-AQ002',
            selectedChoiceIds: ['a'],
            isCorrect: true,
            submittedAt: '2026-05-28T16:06:00.000Z',
            attemptNumber: 1,
          },
        },
      ],
    }

    render(
      <StudentStudyWorkspace
        chapters={[reviewReadyChapter]}
        studentId="student-demo"
      />,
    )

    // Dashboard shows "Review Chapter 15" button
    const reviewButton = screen.getByRole('button', { name: 'Review Chapter 15' })
    expect(reviewButton).toBeEnabled()

    await user.click(reviewButton)

    // Entered review mode — the wrong question shows "Try again"
    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/ })).toBeVisible()
  })
})
