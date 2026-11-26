import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import {
  ch05AuthoredQuestions,
  ch05OfficialQuestions,
} from '@/lib/study/generated-question-fixtures'
import type { ChapterDetail } from '@/lib/study/types'
import { signInAs } from '@/test/sign-in'

const fullCh05Chapter: ChapterDetail = {
  id: 'ch05',
  number: 5,
  title: 'The Structure and Function of Large Biological Molecules',
  focus: 'Protein, lipid, carbohydrate, and nucleic acid foundations.',
  progress: {
    authoredAnswered: 0,
    authoredTotal: ch05AuthoredQuestions.length,
    officialAnswered: 0,
    officialTotal: ch05OfficialQuestions.length,
    wrongQueueCount: 0,
  },
  essentials: [],
  concepts: [],
  authoredQuestions: ch05AuthoredQuestions,
  officialQuestions: ch05OfficialQuestions,
}

describe('student workflow', () => {
  it('keeps chapter selection compact and the active question central', async () => {
    const user = userEvent.setup()
    render(await Page())
    await signInAs(user, 'cindy')

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    expect(
      screen.queryByText('Local frontend prototype for chapter-first USABO preparation.'),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Question navigator' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByLabelText('Chapter')).toBeInTheDocument()
    const nextQuestionButton = screen.getByRole('button', { name: /Next question/ })
    expect(nextQuestionButton).toBeInTheDocument()
    expect(within(nextQuestionButton).queryByText('Next')).not.toBeInTheDocument()
    expect(screen.getByText(/Question 1 of 6/)).toBeInTheDocument()
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('0 / 6')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('0 wrong')
    expect(screen.queryByRole('option', { name: /Chapter 15/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/Practice path/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Current chapter')).not.toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Essentials' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authored question 6.*Not submitted/ })).toBeInTheDocument()
  })

  it('supports previous, next, and direct question selection', async () => {
    const user = userEvent.setup()

    render(await Page())
    await signInAs(user, 'cindy')
    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    await user.click(screen.getByRole('button', { name: /Next question/ }))
    expect(screen.getByText(/Question 2 of 6/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Previous question/ }))
    expect(screen.getByText(/Question 1 of 6/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Authored question 6:/ }))

    expect(screen.getByRole('heading', { name: 'Question 6 of 6' })).toBeInTheDocument()
    expect(screen.getByText('ch05-AQ006')).toBeInTheDocument()
    expect(screen.getByText('Which protein would definitely lack quaternary structure?')).toBeInTheDocument()
  })

  it('uses ten-question navigator pages without a redundant jump menu', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={[fullCh05Chapter]} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    expect(screen.queryByLabelText('Jump to question')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1-10' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '11-20' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '61-67' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '1-20' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authored question 10:/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Authored question 11:/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '11-20' }))

    expect(screen.getByRole('heading', { name: 'Question 11 of 67' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authored question 20:/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Authored question 10:/ })).not.toBeInTheDocument()
  })
})
