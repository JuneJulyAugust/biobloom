import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { ParentProgressPanel } from '@/components/parent-progress'
import type { ParentProgress } from '@/lib/study/types'
import { signInAs } from '@/test/sign-in'

const timedParentProgress: ParentProgress = {
  parentId: 'parent-demo',
  students: [
    {
      studentId: 'student-demo',
      studentName: 'Cindy',
      chapters: [
        {
          chapterId: 'ch05',
          chapterTitle: 'The Structure and Function of Large Biological Molecules',
          answered: 6,
          total: 6,
          wrongQueueCount: 2,
          firstSubmittedAt: '2026-05-28T12:00:00.000Z',
          latestSubmittedAt: '2026-05-28T13:30:00.000Z',
          activeSeconds: 5400,
          completedAt: '2026-05-28T13:30:00.000Z',
        },
      ],
      weakConcepts: ['ch05/protein-structure'],
      recentActivity: ['Needs review: ch05-AQ003'],
    },
  ],
}

describe('parent view', () => {
  it('signs in to the parent view and shows student progress', async () => {
    const user = userEvent.setup()
    render(await Page())

    await signInAs(user, 'fang')

    expect(screen.getByRole('heading', { name: /Parent Progress/ })).toBeInTheDocument()
    expect(screen.getByText(/Wrong-question queue/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Cindy progress metrics/)).toBeInTheDocument()
  })

  it('shows when a chapter was worked and how long completion took', () => {
    render(<ParentProgressPanel progress={timedParentProgress} />)

    expect(screen.getByRole('table', { name: /Cindy chapter progress/ })).toHaveTextContent(
      'May 28, 2026',
    )
    expect(screen.getByRole('table', { name: /Cindy chapter progress/ })).toHaveTextContent(
      '1 h 30 min',
    )
    expect(screen.getByRole('table', { name: /Cindy chapter progress/ })).toHaveTextContent(
      'Complete',
    )
  })
})
