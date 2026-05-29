import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import {
  ch05AuthoredQuestions,
  ch15AuthoredQuestions,
} from '@/lib/study/generated-question-fixtures'
import type { ChapterDetail, QuestionAttempt, StudyQuestion } from '@/lib/study/types'

function attempt(questionId: string, isCorrect: boolean): QuestionAttempt {
  return {
    id: Number(questionId.replace(/\D/g, '')),
    questionId,
    selectedChoiceIds: isCorrect ? ['a'] : ['b'],
    isCorrect,
    submittedAt: '2026-05-29T12:00:00.000Z',
    attemptNumber: 1,
  }
}

function withLatestAttempt(question: StudyQuestion, latestAttempt?: QuestionAttempt) {
  return {
    ...question,
    latestAttempt,
  }
}

const chapter5Questions = [
  withLatestAttempt(ch05AuthoredQuestions[0], attempt('ch05-AQ001', true)),
  withLatestAttempt(ch05AuthoredQuestions[1]),
  withLatestAttempt(ch05AuthoredQuestions[2]),
]

const chapter15Questions = ch15AuthoredQuestions.slice(0, 2).map((question) =>
  withLatestAttempt(question),
)

const dashboardChapters: ChapterDetail[] = [
  {
    id: 'ch05',
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Protein, lipid, carbohydrate, and nucleic acid foundations.',
    progress: {
      authoredAnswered: 1,
      authoredTotal: chapter5Questions.length,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: 0,
    },
    essentials: [],
    concepts: [],
    authoredQuestions: chapter5Questions,
    officialQuestions: [],
  },
  {
    id: 'ch15',
    number: 15,
    title: 'The Chromosomal Basis of Inheritance',
    focus: 'Chromosomes, inheritance patterns, and linkage.',
    progress: {
      authoredAnswered: 0,
      authoredTotal: chapter15Questions.length,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: 0,
    },
    essentials: [],
    concepts: [],
    authoredQuestions: chapter15Questions,
    officialQuestions: [],
  },
]

describe('student chapter dashboard', () => {
  it('starts on a dashboard with chapter progress and status', () => {
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Question navigator' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Question workspace' })).not.toBeInTheDocument()

    const chapter5Row = screen.getByRole('row', {
      name: /Chapter 5.*1 \/ 3 submitted.*1 correct.*0 wrong.*In progress/i,
    })
    expect(within(chapter5Row).getByRole('button', { name: 'Continue Chapter 5' })).toBeEnabled()

    const chapter15Row = screen.getByRole('row', {
      name: /Chapter 15.*0 \/ 2 submitted.*0 correct.*0 wrong.*Not started/i,
    })
    expect(within(chapter15Row).getByRole('button', { name: 'Start Chapter 15' })).toBeEnabled()
  })

  it('opens practice from a chapter row and returns to all chapters', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Continue Chapter 5' }))

    expect(screen.getByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'ch05-AQ001' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'All chapters' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All chapters' }))

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'ch05-AQ001' })).not.toBeInTheDocument()
  })

  it('distinguishes completed chapters from review-ready chapters', () => {
    const completedQuestions = chapter15Questions.map((question) =>
      withLatestAttempt(question, attempt(question.id, true)),
    )
    const reviewReadyQuestions = chapter5Questions.map((question, index) =>
      withLatestAttempt(question, attempt(question.id, index !== 0)),
    )

    render(
      <StudentStudyWorkspace
        chapters={[
          {
            ...dashboardChapters[0],
            progress: {
              authoredAnswered: reviewReadyQuestions.length,
              authoredTotal: reviewReadyQuestions.length,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 1,
            },
            authoredQuestions: reviewReadyQuestions,
          },
          {
            ...dashboardChapters[1],
            progress: {
              authoredAnswered: completedQuestions.length,
              authoredTotal: completedQuestions.length,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
            authoredQuestions: completedQuestions,
          },
        ]}
        studentId="student-demo"
      />,
    )

    expect(
      screen.getByRole('row', {
        name: /Chapter 5.*3 \/ 3 submitted.*2 correct.*1 wrong.*Review ready/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('row', {
        name: /Chapter 15.*2 \/ 2 submitted.*2 correct.*0 wrong.*Complete/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Chapter 15 progress' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
  })
})
