import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { mockChapters } from '@/lib/study/mock-data'
import { mockRouter } from '@/test/setup'
import { signInAs } from '@/test/sign-in'

const fetchMock = vi.fn()

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe('admin panel', () => {
  it('requires a chapter and confirms its name before clearing answers', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({ ok: true })
    const chapters = [mockChapters[0], { ...mockChapters[0], id: 'ch15', number: 15, title: 'Inheritance' }]

    render(<AppShell chapters={chapters} parentProgress={{ parentId: 'parent-demo', students: [] }} />)
    await signInAs(user, 'admin')

    const clearButton = screen.getByRole('button', { name: 'Clear chapter answers' })
    expect(clearButton).toBeDisabled()
    await user.selectOptions(screen.getByLabelText('Chapter to clear'), 'ch15')
    await user.click(clearButton)

    const dialog = screen.getByRole('dialog', { name: 'Confirm clear chapter answers' })
    expect(dialog).toHaveTextContent('Chapter 15: Inheritance')
    expect(dialog).toHaveTextContent('retry history')
    expect(fetchMock).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(clearButton)
    await user.click(screen.getByRole('button', { name: 'Confirm clear chapter answers' }))

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/admin/reset', {
      body: JSON.stringify({ scope: 'chapter', chapterId: 'ch15' }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    expect(await screen.findByText('Answers cleared for Chapter 15: Inheritance.')).toBeInTheDocument()
    expect(mockRouter.refresh).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps chapter confirmation available after failure and prevents duplicate requests', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    let failRequest: (error: Error) => void = () => {}
    fetchMock.mockReturnValue(new Promise((_resolve, reject) => { failRequest = reject }))

    render(<AppShell chapters={mockChapters} parentProgress={{ parentId: 'parent-demo', students: [] }} />)
    await signInAs(user, 'admin')
    await user.selectOptions(screen.getByLabelText('Chapter to clear'), 'ch05')
    await user.click(screen.getByRole('button', { name: 'Clear chapter answers' }))
    await user.click(screen.getByRole('button', { name: 'Confirm clear chapter answers' }))

    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Clear chapter answers' })).toBeDisabled()
    expect(screen.getByLabelText('Chapter to clear')).toBeDisabled()
    failRequest(new Error('network failed'))

    expect(await screen.findByText(/Could not clear the local database/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm clear chapter answers' })).toBeEnabled()
    expect(mockRouter.refresh).not.toHaveBeenCalled()
  })

  it('disables chapter clearing when there are no chapters', async () => {
    const user = userEvent.setup()
    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)
    await signInAs(user, 'admin')
    expect(screen.getByRole('button', { name: 'Clear chapter answers' })).toBeDisabled()
  })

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
