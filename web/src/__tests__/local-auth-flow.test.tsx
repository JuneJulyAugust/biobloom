import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'

describe('local auth flow', () => {
  it('requires a local family login before showing the student workspace', async () => {
    const user = userEvent.setup()
    render(await Page())

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email or name')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Question workspace' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Email or name'), 'cindy')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByText('Signed in as Cindy')).toBeInTheDocument()
  })

  it('asks Fang to choose a workspace when one login matches parent and admin access', async () => {
    const user = userEvent.setup()
    render(await Page())

    await user.type(screen.getByLabelText('Email or name'), 'xufango@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('heading', { name: 'Choose Workspace' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Admin/ }))

    expect(await screen.findByRole('heading', { name: 'Local Database Controls' })).toBeInTheDocument()
    expect(screen.getByText('Signed in as Admin')).toBeInTheDocument()
  })
})
