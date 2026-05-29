import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import type { ChapterDetail, ParentProgress, QuestionAttempt } from '@/lib/study/types'
import { signInAs } from '@/test/sign-in'

function attempt(
  questionId: string,
  submittedAt = '2026-05-29T12:00:00.000Z',
): QuestionAttempt {
  return {
    id: 1,
    questionId,
    selectedChoiceIds: ['a'],
    isCorrect: false,
    submittedAt,
    attemptNumber: 1,
  }
}

function chapterWithStartedAttempt(): ChapterDetail {
  return {
    id: 'ch05',
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Macromolecules.',
    progress: {
      authoredAnswered: 1,
      authoredTotal: 2,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: 1,
    },
    essentials: [],
    concepts: [],
    authoredQuestions: [
      {
        ...ch05AuthoredQuestions[0],
        latestAttempt: attempt(ch05AuthoredQuestions[0].id),
      },
      ch05AuthoredQuestions[1],
    ],
    officialQuestions: [],
  }
}

const emptyParentProgress: ParentProgress = {
  parentId: 'parent-demo',
  students: [],
}

describe('student workspace polish', () => {
  it('shows the BioBloom mark and signed-in avatar in the app chrome', async () => {
    const user = userEvent.setup()
    render(
      <AppShell
        chapters={[chapterWithStartedAttempt()]}
        parentProgress={emptyParentProgress}
      />,
    )

    await signInAs(user, 'cindy')

    expect(screen.getByLabelText('BioBloom learning mark')).toBeInTheDocument()
    expect(screen.getByLabelText('Signed-in user avatar for Cindy')).toBeInTheDocument()
  })

  it('keeps progress, elapsed time, and answer actions in the focused practice surface', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-29T13:30:00.000Z'))

    render(
      <StudentStudyWorkspace
        chapters={[chapterWithStartedAttempt()]}
        initialChapterId="ch05"
        studentId="student-demo"
      />,
    )

    expect(screen.getByLabelText('Focused practice progress')).toHaveTextContent('1 / 2')
    expect(screen.getByLabelText('Focused practice progress')).toHaveTextContent('1 wrong')
    expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('1 h 30 min')
    expect(screen.getByLabelText('Answer panel')).toContainElement(
      screen.getByRole('button', { name: /Try again/i }),
    )

    vi.useRealTimers()
  })
})
