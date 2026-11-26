import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import type { ChapterDetail, QuestionAttempt } from '@/lib/study/types'

function attempt(questionId: string, selectedChoiceIds: string[], isCorrect: boolean): QuestionAttempt {
  return {
    id: Number(questionId.replace(/\D/g, '')),
    questionId,
    selectedChoiceIds,
    isCorrect,
    submittedAt: '2026-05-28T16:00:00.000Z',
    attemptNumber: 1,
  }
}

function chapterWithAttempts(attemptsByQuestionId: Record<string, QuestionAttempt>): ChapterDetail {
  const questions = ch05AuthoredQuestions.slice(0, 3).map((question) => ({
    ...question,
    latestAttempt: attemptsByQuestionId[question.id],
  }))

  return {
    id: 'ch05',
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Protein foundations.',
    progress: {
      authoredAnswered: Object.keys(attemptsByQuestionId).length,
      authoredTotal: questions.length,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: Object.values(attemptsByQuestionId).filter((item) => !item.isCorrect).length,
    },
    essentials: [],
    concepts: [],
    authoredQuestions: questions,
    officialQuestions: [],
  }
}

describe('student chapter summary', () => {
  it('shows question statuses and locks wrong-question practice until all questions are submitted', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[chapterWithAttempts({ 'ch05-AQ001': attempt('ch05-AQ001', ['b'], false) })]}
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Continue Chapter 5' }))

    expect(screen.getByRole('button', { name: /Authored question 1.*Wrong.*1 try/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authored question 2.*Not submitted/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    expect(screen.getByRole('heading', { name: 'Chapter 5 Question Summary' })).toBeInTheDocument()
    expect(screen.getByText(/Submit all 3 questions to unlock wrong-question review/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review wrong questions \(1\)/ })).toBeDisabled()
    expect(screen.getByRole('columnheader', { name: 'Initial tries' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Review tries' })).toBeInTheDocument()

    const firstRow = screen.getByRole('row', { name: /1 ch05-AQ001 Authored Submitted Wrong 1 0/ })
    expect(within(firstRow).getByRole('button', { name: 'Locked' })).toBeDisabled()
  })

  it('unlocks wrong-question practice from the summary after every question is submitted', async () => {
    const user = userEvent.setup()
    render(
      <StudentStudyWorkspace
        chapters={[
          chapterWithAttempts({
            'ch05-AQ001': attempt('ch05-AQ001', ['b'], false),
            'ch05-AQ002': attempt('ch05-AQ002', ['a'], true),
            'ch05-AQ003': attempt('ch05-AQ003', ['a'], true),
          }),
        ]}
        initialQuestionId="ch05-AQ003"
        studentId="student-demo"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))
    const practiceWrongQuestions = screen.getByRole('button', {
      name: /Review wrong questions \(1\)/,
    })

    expect(screen.getByText(/Wrong-question review is unlocked/)).toBeInTheDocument()
    expect(practiceWrongQuestions).toBeEnabled()

    const firstRow = screen.getByRole('row', { name: /1 ch05-AQ001 Authored Submitted Wrong/ })
    await user.click(within(firstRow).getByRole('button', { name: 'Review' }))
    expect(screen.getByRole('heading', { name: /^Question 1 of / })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    const thirdRow = screen.getByRole('row', { name: /3 ch05-AQ003 Authored Submitted Correct/ })
    await user.click(within(thirdRow).getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('heading', { name: /^Question 3 of / })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Chapter summary' }))

    await user.click(screen.getByRole('button', {
      name: /Review wrong questions \(1\)/,
    }))

    expect(screen.getByRole('heading', { name: /^Question 1 of / })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()
  })
})
