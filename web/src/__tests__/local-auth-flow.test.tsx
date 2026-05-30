import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { mockRouter } from '@/test/setup'

describe('local auth flow', () => {
  it('shows a clear error when no local account matches the submitted login', async () => {
    const user = userEvent.setup()
    render(await Page())

    await user.type(screen.getByLabelText('Email or name'), 'unknown learner')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('alert')).toHaveTextContent('No local account matches that name or email.')
    expect(screen.queryByRole('heading', { name: 'Choose Workspace' })).not.toBeInTheDocument()
  })

  it('requires a local family login before showing the student workspace', async () => {
    const user = userEvent.setup()
    render(await Page())

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email or name')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Question workspace' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Email or name'), 'cindy')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('region', { name: 'Chapter dashboard' })).toBeInTheDocument()
    expect(screen.getByLabelText('Signed-in user')).toHaveTextContent('Signed in as Cindy')
  })

  it('preserves study guide query parameters when signing in and clears them when signing out', async () => {
    const user = userEvent.setup()
    render(await Page({
      searchParams: Promise.resolve({
        chapter: 'ch05',
        guide: 'ch05/essentials',
      }),
    }))

    await user.type(screen.getByLabelText('Email or name'), 'cindy')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Chapter 5 Study Guide' })).toBeInTheDocument()
    expect(mockRouter.replace).not.toHaveBeenCalled()

    mockRouter.replace.mockClear()
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(screen.getByLabelText('Email or name')).toBeInTheDocument()
    expect(mockRouter.replace).toHaveBeenCalledWith('/', { scroll: false })
  })

  it('asks Fang to choose a workspace when one login matches parent and admin access', async () => {
    const user = userEvent.setup()
    render(await Page())

    await user.type(screen.getByLabelText('Email or name'), 'xufango@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('heading', { name: 'Choose Workspace' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Admin/ }))

    expect(await screen.findByRole('heading', { name: 'Local Database Controls' })).toBeInTheDocument()
    expect(screen.getByLabelText('Signed-in user')).toHaveTextContent('Signed in as Admin')
  })
})
