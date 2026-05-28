import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import type { ChapterDetail } from '@/lib/study/types'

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
        answer: '',
        readMore: [],
      },
      analysis: {
        whatYouNeedToKnow: [],
        memoryHooks: [],
        tryItYourself: [],
        whyThisQuestionIsHard: [],
        reasoningWalkthrough: [],
        optionAnalysis: [],
        gapCheck: [],
      },
      latestAttempt: {
        id: 1,
        questionId: 'ch15-AQ001',
        selectedChoiceIds: ['b'],
        isCorrect: false,
        submittedAt: '2026-05-28T16:00:00.000Z',
      },
    },
  ],
  officialQuestions: [],
}

describe('submitted question state', () => {
  it('shows the latest submitted answer and allows a new practice attempt', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={[submittedChapter]} studentId="student-demo" />)

    const submittedChoice = screen.getByRole('radio', {
      name: /Affected females are much more common/,
    })

    expect(submittedChoice).toBeChecked()
    expect(submittedChoice).toBeDisabled()
    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Practice again/ }))

    expect(submittedChoice).not.toBeChecked()
    expect(submittedChoice).not.toBeDisabled()
    expect(screen.queryByRole('heading', { name: 'Not yet' })).not.toBeInTheDocument()
  })
})
