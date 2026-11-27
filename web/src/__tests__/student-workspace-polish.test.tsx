import { render, screen, within } from '@testing-library/react'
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
  isCorrect = false,
  attemptNumber = 1,
): QuestionAttempt {
  return {
    id: 1,
    questionId,
    selectedChoiceIds: ['a'],
    isCorrect,
    submittedAt,
    attemptNumber,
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

    expect(screen.queryByLabelText('Focused practice progress')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('1 / 2')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('1 wrong')
    expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('1 h 30 min 0 sec')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('In progress')
    expect(screen.getByLabelText('Answer panel')).toContainElement(
      screen.getByRole('button', { name: /Try again/i }),
    )

    vi.useRealTimers()
  })

  it('hides the active timer after every chapter question has been submitted', () => {
    const completedChapter = chapterWithStartedAttempt()
    completedChapter.progress.authoredAnswered = 2
    completedChapter.authoredQuestions = [
      {
        ...completedChapter.authoredQuestions[0],
        latestAttempt: attempt(completedChapter.authoredQuestions[0].id),
      },
      {
        ...completedChapter.authoredQuestions[1],
        latestAttempt: attempt(
          completedChapter.authoredQuestions[1].id,
          '2026-05-29T12:10:00.000Z',
          true,
        ),
      },
    ]

    render(
      <StudentStudyWorkspace
        chapters={[completedChapter]}
        initialChapterId="ch05"
        studentId="student-demo"
      />,
    )

    expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('Finished in 10 min 0 sec')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('2 / 2')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('1 wrong')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('Review ready')
  })

  it('shows multi-day chapter spans in days and hours', () => {
    const completedChapter = chapterWithStartedAttempt()
    completedChapter.authoredQuestions = [
      completedChapter.authoredQuestions[0],
      {
        ...completedChapter.authoredQuestions[1],
        latestAttempt: attempt(completedChapter.authoredQuestions[1].id, '2026-05-31T15:20:00.000Z', true),
      },
    ]

    render(<StudentStudyWorkspace chapters={[completedChapter]} initialChapterId="ch05" studentId="student-demo" />)

    expect(screen.getByLabelText('Chapter elapsed time')).toHaveTextContent('Finished in 2 d 3 h')
  })

  it('marks a chapter done when all wrong questions have used the full review budget', () => {
    const exhaustedChapter = chapterWithStartedAttempt()
    exhaustedChapter.progress.authoredAnswered = 2
    exhaustedChapter.authoredQuestions = [
      {
        ...exhaustedChapter.authoredQuestions[0],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[0].id,
          '2026-05-29T12:30:00.000Z',
          false,
          4,
        ),
      },
      {
        ...exhaustedChapter.authoredQuestions[1],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[1].id,
          '2026-05-29T12:10:00.000Z',
          true,
        ),
      },
    ]

    render(<StudentStudyWorkspace chapters={[exhaustedChapter]} studentId="student-demo" />)

    expect(screen.getByRole('row', { name: /Chapter 5.*2 \/ 2 submitted.*1 wrong.*Done/ })).toBeInTheDocument()
    expect(screen.queryByText('Review ready')).not.toBeInTheDocument()
  })

  it('shows review done in the focused progress chip after all wrong tries are exhausted', () => {
    const exhaustedChapter = chapterWithStartedAttempt()
    exhaustedChapter.progress.authoredAnswered = 2
    exhaustedChapter.authoredQuestions = [
      {
        ...exhaustedChapter.authoredQuestions[0],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[0].id,
          '2026-05-29T12:30:00.000Z',
          false,
          4,
        ),
      },
      {
        ...exhaustedChapter.authoredQuestions[1],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[1].id,
          '2026-05-29T12:10:00.000Z',
          true,
        ),
      },
    ]

    render(
      <StudentStudyWorkspace
        chapters={[exhaustedChapter]}
        initialChapterId="ch05"
        studentId="student-demo"
      />,
    )

    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('Review done')
  })

  it('opens exhausted wrong questions from the summary without another retry', async () => {
    const user = userEvent.setup()
    const exhaustedChapter = chapterWithStartedAttempt()
    exhaustedChapter.progress.authoredAnswered = 2
    exhaustedChapter.authoredQuestions = [
      {
        ...exhaustedChapter.authoredQuestions[0],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[0].id,
          '2026-05-29T12:30:00.000Z',
          false,
          4,
        ),
      },
      {
        ...exhaustedChapter.authoredQuestions[1],
        latestAttempt: attempt(
          exhaustedChapter.authoredQuestions[1].id,
          '2026-05-29T12:10:00.000Z',
          true,
        ),
      },
    ]

    render(<StudentStudyWorkspace chapters={[exhaustedChapter]} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Review Chapter 5' }))
    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    expect(screen.getByText(/Review attempts are finished for this chapter/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review wrong questions \(0\)/ })).toBeDisabled()

    const exhaustedRow = screen.getByRole('row', {
      name: /ch05-AQ001.*Submitted.*Wrong.*Open/,
    })
    await user.click(within(exhaustedRow).getByRole('button', { name: 'Open' }))

    expect(screen.getByRole('heading', { name: 'Review complete' })).toBeInTheDocument()
    expect(screen.getByLabelText('Correct answer')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/i })).not.toBeInTheDocument()
  })

  it('starts wrong-question review at the first wrong question with attempts left', async () => {
    const user = userEvent.setup()
    const mixedChapter = chapterWithStartedAttempt()
    mixedChapter.progress.authoredAnswered = 2
    mixedChapter.authoredQuestions = [
      {
        ...mixedChapter.authoredQuestions[0],
        latestAttempt: attempt(
          mixedChapter.authoredQuestions[0].id,
          '2026-05-29T12:30:00.000Z',
          false,
          4,
        ),
      },
      {
        ...mixedChapter.authoredQuestions[1],
        latestAttempt: attempt(
          mixedChapter.authoredQuestions[1].id,
          '2026-05-29T12:10:00.000Z',
          false,
          2,
        ),
      },
    ]

    render(<StudentStudyWorkspace chapters={[mixedChapter]} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Review Chapter 5' }))
    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    await user.click(screen.getByRole('button', { name: /Review wrong questions \(1\)/ }))

    expect(screen.getByRole('heading', { name: 'Question 2 of 2' })).toBeInTheDocument()
    expect(screen.getByText(mixedChapter.authoredQuestions[1].id)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/i })).toBeInTheDocument()
  })

  it('omits the analysis deck when a completed question has no analysis sections', () => {
    const sparseChapter = chapterWithStartedAttempt()
    sparseChapter.progress.authoredAnswered = 1
    sparseChapter.progress.authoredTotal = 1
    sparseChapter.authoredQuestions = [
      {
        ...sparseChapter.authoredQuestions[0],
        analysis: {
          gapCheck: [],
          memoryHooks: [],
          optionAnalysis: [],
          reasoningWalkthrough: [],
          tryItYourself: [],
          whatYouNeedToKnow: [],
          whyThisQuestionIsHard: [],
        },
        latestAttempt: attempt(
          sparseChapter.authoredQuestions[0].id,
          '2026-05-29T12:30:00.000Z',
          true,
        ),
      },
    ]

    render(
      <StudentStudyWorkspace
        chapters={[sparseChapter]}
        initialChapterId="ch05"
        studentId="student-demo"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Correct' })).toBeInTheDocument()
    expect(screen.getByLabelText('Correct answer')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Analysis sections' })).not.toBeInTheDocument()
  })
})
