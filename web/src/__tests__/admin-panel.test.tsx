import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { signInAs } from '@/test/sign-in'

const fetchMock = vi.fn()

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe('admin panel', () => {
  it('confirms and clears only study tables when requested', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'cleared' }),
    })

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    await signInAs(user, 'admin')
    await user.click(screen.getByRole('button', { name: /Delete study data/ }))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: /Confirm delete study data/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Confirm delete study data$/ }))

    expect(fetchMock).toHaveBeenCalledWith('/api/admin/reset', {
      body: JSON.stringify({ scope: 'study' }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    expect(await screen.findByText(/Study attempts deleted/)).toBeInTheDocument()
  })

  it('can request separate question and full resets after confirmation', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'cleared' }),
    })

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    await signInAs(user, 'admin')
    await user.click(screen.getByRole('button', { name: /Delete questions/ }))
    await user.click(screen.getByRole('button', { name: /^Confirm delete questions$/ }))

    await user.click(screen.getByRole('button', { name: /Delete all/ }))
    await user.click(screen.getByRole('button', { name: /^Confirm delete all$/ }))

    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/admin/reset', {
      body: JSON.stringify({ scope: 'questions' }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/admin/reset', {
      body: JSON.stringify({ scope: 'all' }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
  })

  it('can cancel a pending reset and reports reset failures', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: false,
      text: async () => 'reset failed',
    })

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    await signInAs(user, 'admin')
    await user.click(screen.getByRole('button', { name: /Delete study data/ }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog', { name: /Confirm delete study data/ })).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /Delete study data/ }))
    await user.click(screen.getByRole('button', { name: /^Confirm delete study data$/ }))

    expect(await screen.findByText(/Could not clear the local database/)).toBeInTheDocument()
  })
})
