import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { writeLocalSessionId } from '@/lib/auth/local-session-store'

describe('app shell session lookup', () => {
  it('falls back to local sign in when a stored session ID is no longer known', () => {
    writeLocalSessionId('removed-session')

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    expect(screen.getByLabelText('Email or name')).toBeInTheDocument()
    expect(screen.queryByText(/Signed in as/)).not.toBeInTheDocument()
  })
})
