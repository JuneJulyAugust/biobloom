import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { signInAs } from '@/test/sign-in'

describe('practice flow', () => {
  it('reveals hints, accepts an answer, and shows explanation feedback', async () => {
    const user = userEvent.setup()
    render(await Page())
    await signInAs(user, 'cindy')

    await user.selectOptions(screen.getByLabelText('Chapter'), 'ch15')
    await user.click(screen.getByRole('button', { name: /Show hint/ }))

    expect(screen.getByText(/Orient/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Affected males are much more common/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(screen.getByRole('heading', { name: 'Correct' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Question analysis' })).toBeInTheDocument()
    expect(screen.getByText('Correct answer')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What you need to know' })).toBeInTheDocument()
    expect(screen.getByText('Fathers pass their X chromosome to daughters, not sons.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Reasoning walkthrough' })).toBeInTheDocument()
    expect(screen.getByText(/Male bias is a classic clue/)).toBeInTheDocument()
    expect(screen.getByText(/Read more/)).toBeInTheDocument()
  })
})
