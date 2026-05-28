import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { signInAs } from '@/test/sign-in'

describe('student workflow', () => {
  it('keeps chapter selection compact and the active question central', async () => {
    const user = userEvent.setup()
    render(await Page())
    await signInAs(user, 'cindy')

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(
      screen.queryByText('Local frontend prototype for chapter-first USABO preparation.'),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Question navigator' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Question workspace' })).toBeInTheDocument()
    expect(screen.getByLabelText('Chapter')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Next question/ })).toBeInTheDocument()
    expect(screen.getByText(/Question 1 of 67/)).toBeInTheDocument()
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('0 / 67')
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('submitted / total')
    expect(screen.queryByText(/Practice path/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Current chapter')).not.toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Essentials' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Chapter'), 'ch15')

    expect(screen.getByText(/Question 1 of 69/)).toBeInTheDocument()
    expect(screen.getByLabelText('Chapter progress')).toHaveTextContent('0 / 69')
    expect(screen.getByRole('heading', { name: /ch15-AQ001/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /USABO question 31/ })).toBeInTheDocument()
  })

  it('supports previous, next, and direct question jumping', async () => {
    const user = userEvent.setup()
    render(await Page())
    await signInAs(user, 'cindy')

    await user.click(screen.getByRole('button', { name: /Next question/ }))
    expect(screen.getByText(/Question 2 of 67/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Previous question/ }))
    expect(screen.getByText(/Question 1 of 67/)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Jump to question'), '2010-Q01')

    expect(screen.getByRole('heading', { name: '2010-Q01' })).toBeInTheDocument()
    expect(screen.getByText(/Choose all that apply/)).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThan(1)

    await user.selectOptions(screen.getByLabelText('Jump to question'), 'ch05-AQ006')

    expect(screen.getByRole('heading', { name: 'ch05-AQ006' })).toBeInTheDocument()
    expect(screen.getByText('Which protein would definitely lack quaternary structure?')).toBeInTheDocument()
  })
})
