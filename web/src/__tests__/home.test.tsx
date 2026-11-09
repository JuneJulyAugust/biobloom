import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import Page from '@/app/page'
import { signInAs } from '@/test/sign-in'

afterEach(() => vi.unstubAllEnvs())

describe('BioBloom home page', () => {
  it.each([undefined, 'false', 'true'])('shows bulk admin controls only when explicitly enabled (%s)', async (setting) => {
    vi.stubEnv('BIOBLOOM_ENABLE_ADMIN_RESET', setting)
    const user = userEvent.setup()
    render(await Page())
    await signInAs(user, 'admin')

    expect(screen.getByRole('button', { name: 'Clear chapter answers' })).toBeInTheDocument()
    expect(Boolean(screen.queryByRole('button', { name: 'Delete all' }))).toBe(setting === 'true')
  })

  it('renders the local prototype heading', async () => {
    render(await Page())

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
  })
})
