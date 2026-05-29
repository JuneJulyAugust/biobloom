import { render, screen } from '@testing-library/react'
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
      hints: [],
      explanation: {
        plainWords: 'Males have one X chromosome.',
        coreRule: 'X-linked recessive traits appear more often in males.',
        answer: 'Affected males are much more common than affected females.',
        readMore: ['Chapter 15 sex linkage section'],
      },
      analysis: {
        whatYouNeedToKnow: ['A male has only one X chromosome.'],
        memoryHooks: ['XY means one X copy.'],
        tryItYourself: ['Predict the affected sex when the recessive allele is X-linked.'],
        whyThisQuestionIsHard: ['Dominant and recessive patterns can look similar in small families.'],
        reasoningWalkthrough: [
          'Find the chromosome that carries the allele.',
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
    expect(screen.getByRole('heading', { name: 'What you need to know' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Word roots / memory hooks' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Try it yourself' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Reasoning walkthrough' })).toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Gap check' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Submit answer/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Try again/ }))

    expect(submittedChoice).not.toBeChecked()
    expect(submittedChoice).not.toBeDisabled()
    expect(screen.queryByRole('heading', { name: 'Not yet' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Submit answer/ })).toBeInTheDocument()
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

  it('keeps final review retry visible after three wrong attempts', () => {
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

    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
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
    expect(screen.getByRole('heading', { name: 'Each option' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gap check' })).toBeInTheDocument()
  })
})
