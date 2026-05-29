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
  it('shows an empty state when no student is linked yet', () => {
    render(<ParentProgressPanel progress={{ parentId: 'parent-demo', students: [] }} />)

    expect(screen.getByRole('heading', { name: 'Parent Progress' })).toBeInTheDocument()
    expect(screen.getByText('No linked students yet.')).toBeInTheDocument()
  })

  it('shows zero coverage when the linked student has no imported questions yet', () => {
    render(
      <ParentProgressPanel
        progress={{
          parentId: 'parent-demo',
          students: [
            {
              chapters: [
                {
                  activeSeconds: null,
                  answered: 0,
                  chapterId: 'ch00',
                  chapterTitle: 'Pending Import',
                  completedAt: undefined,
                  firstSubmittedAt: undefined,
                  latestSubmittedAt: undefined,
                  total: 0,
                  wrongQueueCount: 0,
                },
              ],
              recentActivity: [],
              studentId: 'student-demo',
              studentName: 'Cindy',
              weakConcepts: [],
            },
          ],
        }}
      />,
    )

    expect(screen.getByLabelText('Cindy progress metrics')).toHaveTextContent('Coverage0%')
  })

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

  it('formats parent rows for not-started, in-progress, minute, and exact-hour states', () => {
    render(
      <ParentProgressPanel
        progress={{
          parentId: 'parent-demo',
          students: [
            {
              chapters: [
                {
                  activeSeconds: null,
                  answered: 0,
                  chapterId: 'ch01',
                  chapterTitle: 'Introduction',
                  completedAt: undefined,
                  firstSubmittedAt: undefined,
                  latestSubmittedAt: undefined,
                  total: 2,
                  wrongQueueCount: 0,
                },
                {
                  activeSeconds: null,
                  answered: 0,
                  chapterId: 'ch00',
                  chapterTitle: 'Pending Import',
                  completedAt: undefined,
                  firstSubmittedAt: undefined,
                  latestSubmittedAt: undefined,
                  total: 0,
                  wrongQueueCount: 0,
                },
                {
                  activeSeconds: 600,
                  answered: 1,
                  chapterId: 'ch02',
                  chapterTitle: 'Chemistry',
                  completedAt: undefined,
                  firstSubmittedAt: '2026-05-29T12:00:00.000Z',
                  latestSubmittedAt: '2026-05-29T12:10:00.000Z',
                  total: 2,
                  wrongQueueCount: 1,
                },
                {
                  activeSeconds: 3600,
                  answered: 2,
                  chapterId: 'ch03',
                  chapterTitle: 'Water',
                  completedAt: '2026-05-29T13:00:00.000Z',
                  firstSubmittedAt: '2026-05-29T12:00:00.000Z',
                  latestSubmittedAt: '2026-05-29T13:00:00.000Z',
                  total: 2,
                  wrongQueueCount: 0,
                },
              ],
              recentActivity: [],
              studentId: 'student-demo',
              studentName: 'Cindy',
              weakConcepts: [],
            },
          ],
        }}
      />,
    )

    const table = screen.getByRole('table', { name: /Cindy chapter progress/ })
    expect(table).toHaveTextContent('Not started')
    expect(table).toHaveTextContent('In progress')
    expect(table).toHaveTextContent('10 min')
    expect(table).toHaveTextContent('1 h')
    expect(screen.getByText('No weak concepts yet')).toBeInTheDocument()
    expect(screen.getByText('No submissions yet')).toBeInTheDocument()
  })
})
