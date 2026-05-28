import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShell } from '@/components/app-shell'
import { signInAs } from '@/test/sign-in'

const fetchMock = vi.fn()

afterEach(() => {
  fetchMock.mockReset()
})

describe('admin panel', () => {
  it('lets the admin clear local database tables', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'cleared' }),
    })

    render(<AppShell chapters={[]} parentProgress={{ parentId: 'parent-demo', students: [] }} />)

    await signInAs(user, 'admin')
    await user.click(screen.getByRole('button', { name: /Clear local database/ }))

    expect(fetchMock).toHaveBeenCalledWith('/api/admin/reset', { method: 'POST' })
    expect(await screen.findByText(/Local database tables cleared/)).toBeInTheDocument()
  })
})
