import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import {
  ch05AuthoredQuestions,
  ch15AuthoredQuestions,
} from '@/lib/study/generated-question-fixtures'
import type {
  ChapterDetail,
  ChapterStudyGuide,
  QuestionAttempt,
  StudyQuestion,
} from '@/lib/study/types'
import { mockRouter } from '@/test/setup'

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
    studyGuide: studyGuide(),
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

function studyGuide(): ChapterStudyGuide {
  return {
    essentials: {
      id: 'ch05/essentials',
      kind: 'essentials',
      markdown: '# Essential Rules\n\nAlpha controls the result.',
      summary: 'Alpha controls the result.',
      title: 'Essential Rules',
    },
    concepts: [
      {
        id: 'ch05/protein-structure-levels',
        kind: 'concept',
        markdown: '# Protein Structure Levels\n\nShape follows bonds.',
        summary: 'Shape follows bonds.',
        title: 'Protein Structure Levels',
      },
    ],
    misconceptions: {
      id: 'ch05/misconceptions',
      kind: 'misconceptions',
      markdown: '# Common Mixups\n\nDo not merge monomers.',
      summary: 'Do not merge monomers.',
      title: 'Common Mixups',
    },
  }
}

describe('student chapter dashboard', () => {
  it('organizes chapter progress and status into collapsible parts', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Question navigator' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Question workspace' })).not.toBeInTheDocument()
    const cellBiology = screen.getByRole('button', { name: 'Cell biology', exact: true })
    const genetics = screen.getByRole('button', { name: 'Genetics', exact: true })
    expect(cellBiology).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    await user.click(cellBiology)

    const chapter5Row = screen.getByRole('row', {
      name: /Chapter 5.*1 \/ 3 submitted.*1 correct.*0 wrong.*In progress/i,
    })
    expect(within(chapter5Row).getByRole('button', { name: 'Continue Chapter 5' })).toBeEnabled()
    expect(within(chapter5Row).getByRole('button', { name: 'Study guide Chapter 5' })).toBeEnabled()
    expect(within(chapter5Row).getByText('Practice')).toBeInTheDocument()
    expect(within(chapter5Row).getByText('Study guide')).toBeInTheDocument()

    await user.click(genetics)
    expect(cellBiology).toHaveAttribute('aria-expanded', 'false')
    const chapter15Row = screen.getByRole('row', {
      name: /Chapter 15.*0 \/ 2 submitted.*0 correct.*0 wrong.*Not started/i,
    })
    expect(within(chapter15Row).getByRole('button', { name: 'Start Chapter 15' })).toBeEnabled()
    expect(within(chapter15Row).getByRole('button', { name: 'Study guide Chapter 15' })).toBeDisabled()
  })

  it('opens practice from a chapter row and returns to all chapters', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Cell biology', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Continue Chapter 5' }))

    expect(screen.getByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /^Question 1 of / })).toBeInTheDocument()
    expect(screen.getByText('ch05-AQ001')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'All chapters' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All chapters' }))

    expect(screen.getByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /^Question 1 of / })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cell biology', exact: true })).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens a chapter study guide from the dashboard row', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Cell biology', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Study guide Chapter 5' }))

    expect(screen.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Essentials' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('heading', { name: 'Essential Rules' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Study guide Chapter 5' })).not.toBeInTheDocument()
  })

  it('pages through study guide documents and returns to the top', async () => {
    const user = userEvent.setup()
    render(<StudentStudyWorkspace chapters={dashboardChapters} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Cell biology' }))
    await user.click(screen.getByRole('button', { name: 'Study guide Chapter 5' }))
    const pager = screen.getByRole('navigation', { name: 'Study guide pages' })
    expect(within(pager).queryByRole('button', { name: /^Previous/ })).not.toBeInTheDocument()

    await user.click(within(pager).getByRole('button', { name: 'Next: Protein Structure Levels' }))

    expect(screen.getByRole('region', { name: 'Protein Structure Levels' })).toBeInTheDocument()
    expect(mockRouter.replace).toHaveBeenLastCalledWith(
      '/?chapter=ch05&guide=ch05%2Fprotein-structure-levels',
      { scroll: true },
    )
    expect(within(pager).getByRole('button', { name: 'Previous: Essential Rules' })).toBeEnabled()
    expect(within(pager).getByRole('button', { name: 'Next: Common Mixups' })).toBeEnabled()
  })

  it('omits study guide paging for a single-document guide', async () => {
    const user = userEvent.setup()
    const guide = studyGuide()
    const singleDocumentChapter = {
      ...dashboardChapters[0],
      studyGuide: { ...guide, concepts: [], misconceptions: { ...guide.misconceptions, markdown: '' } },
    }
    render(<StudentStudyWorkspace chapters={[singleDocumentChapter]} studentId="student-demo" />)

    await user.click(screen.getByRole('button', { name: 'Read the Chapter 5 study guide' }))

    expect(screen.getByRole('region', { name: 'Essential Rules' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Study guide pages' })).not.toBeInTheDocument()
  })

  it('distinguishes completed chapters from review-ready chapters', async () => {
    const user = userEvent.setup()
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

    await user.click(screen.getByRole('button', { name: 'Cell biology', exact: true }))
    expect(
      screen.getByRole('row', {
        name: /Chapter 5.*3 \/ 3 submitted.*2 correct.*1 wrong.*Review ready/i,
      }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Genetics', exact: true }))
    expect(
      screen.getByRole('row', {
        name: /Chapter 15.*2 \/ 2 submitted.*2 correct.*0 wrong.*Done/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Chapter 15 progress' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
    const upNext = screen.getByRole('region', { name: /^Chapter 5 The Structure/ })
    expect(within(upNext).getByText('Ready for review')).toBeInTheDocument()
    expect(within(upNext).getByText('3 / 3 submitted · 1 to review')).toBeInTheDocument()
    expect(within(upNext).getByRole('button', { name: 'Review wrong questions' })).toBeEnabled()
  })

  it('recommends the most recently practiced unfinished chapter', async () => {
    const user = userEvent.setup()
    const laterAttempt = { ...attempt(chapter15Questions[0].id, true), submittedAt: '2026-06-02T09:00:00.000Z' }
    render(
      <StudentStudyWorkspace
        chapters={[
          dashboardChapters[0],
          {
            ...dashboardChapters[1],
            authoredQuestions: [withLatestAttempt(chapter15Questions[0], laterAttempt), chapter15Questions[1]],
          },
        ]}
        studentId="student-demo"
      />,
    )

    const upNext = screen.getByRole('region', { name: /^Chapter 15 The Chromosomal/ })
    expect(within(upNext).getByText('Continue where you left off')).toBeInTheDocument()
    expect(within(upNext).getByText('1 / 2 submitted')).toBeInTheDocument()
    expect(within(upNext).queryByRole('button', { name: /study guide/ })).not.toBeInTheDocument()

    await user.click(within(upNext).getByRole('button', { name: 'Continue practice' }))

    expect(screen.getByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(within(screen.getByLabelText('Chapter')).getByText('Chapter 15')).toBeInTheDocument()
  })

  it('recommends the first focus chapter before any practice', async () => {
    const user = userEvent.setup()
    const freshChapters = [dashboardChapters[1], {
      ...dashboardChapters[0],
      authoredQuestions: chapter5Questions.map((question) => withLatestAttempt(question)),
    }]
    render(<StudentStudyWorkspace chapters={freshChapters} studentId="student-demo" />)

    const upNext = screen.getByRole('region', { name: /^Chapter 5 The Structure/ })
    expect(within(upNext).getByText('Start here')).toBeInTheDocument()
    expect(within(upNext).getByRole('button', { name: 'Start practice' })).toBeEnabled()

    await user.click(within(upNext).getByRole('button', { name: 'Read the Chapter 5 study guide' }))

    expect(screen.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeInTheDocument()
  })

  it('hides the recommendation once every chapter is done', () => {
    const completedChapter = {
      ...dashboardChapters[1],
      authoredQuestions: chapter15Questions.map((question) => withLatestAttempt(question, attempt(question.id, true))),
    }
    render(<StudentStudyWorkspace chapters={[completedChapter]} studentId="student-demo" />)

    expect(within(screen.getByLabelText('Overall student progress')).getByText('100%')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /^Chapter 15/ })).not.toBeInTheDocument()
  })
})
