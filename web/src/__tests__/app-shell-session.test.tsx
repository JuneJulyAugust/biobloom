import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { writeLocalSessionId } from '@/lib/auth/local-session-store'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'

describe('app shell session lookup', () => {
  it('falls back to local sign in when a stored session ID is no longer known', () => {
    writeLocalSessionId('removed-session')

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    expect(screen.getByLabelText('Email or name')).toBeInTheDocument()
    expect(screen.queryByText(/Signed in as/)).not.toBeInTheDocument()
  })

  it('renders the student view when a known session is active', () => {
    writeLocalSessionId('student-demo')

    render(
      <AppShell
        chapters={[
          {
            authoredQuestions: [ch05AuthoredQuestions[0]],
            concepts: [],
            essentials: [],
            focus: 'Protein and amino acids.',
            id: 'ch05',
            number: 5,
            officialQuestions: [],
            progress: {
              authoredAnswered: 1,
              authoredTotal: 1,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
            title: 'The Structure and Function of Large Biological Molecules',
          },
        ]}
        initialChapterId="ch05"
        parentProgress={{ parentId: 'parent-demo', students: [] }}
      />,
    )

    expect(screen.getByLabelText('Signed-in user')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  })

  it('handles guide-only deep links without a chapter query param', () => {
    writeLocalSessionId('student-demo')

    render(
      <AppShell
        chapters={[
          {
            authoredQuestions: [ch05AuthoredQuestions[0]],
            concepts: [],
            essentials: [],
            focus: 'Protein and amino acids.',
            id: 'ch05',
            number: 5,
            officialQuestions: [],
            progress: {
              authoredAnswered: 1,
              authoredTotal: 1,
              officialAnswered: 0,
              officialTotal: 0,
              wrongQueueCount: 0,
            },
            title: 'The Structure and Function of Large Biological Molecules',
            studyGuide: {
              essentials: {
                id: 'ch05/essentials',
                kind: 'essentials',
                markdown: '# Essentials',
                position: 1,
                summary: 'Essentials summary.',
                title: 'Essentials',
              },
              concepts: [],
              misconceptions: {
                id: 'ch05/misconceptions',
                kind: 'misconceptions',
                markdown: '# Misconceptions',
                position: 2,
                summary: 'Misconceptions summary.',
                title: 'Misconceptions',
              },
            },
          },
        ]}
        initialGuideId="ch05/essentials"
        parentProgress={{ parentId: 'parent-demo', students: [] }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Essentials' })).toBeInTheDocument()
  })
})
