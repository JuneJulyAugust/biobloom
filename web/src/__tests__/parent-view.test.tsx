import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'
import { signInAs } from '@/test/sign-in'

describe('parent view', () => {
  it('signs in to the parent view and shows student progress', async () => {
    const user = userEvent.setup()
    render(await Page())

    await signInAs(user, 'fang')

    expect(screen.getByRole('heading', { name: /Parent Progress/ })).toBeInTheDocument()
    expect(screen.getByText(/Wrong-question queue/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Cindy progress metrics/)).toBeInTheDocument()
  })
})
