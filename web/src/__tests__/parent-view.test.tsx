import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'

describe('parent view', () => {
  it('switches to parent view and shows student progress', async () => {
    const user = userEvent.setup()
    render(await Page())

    await user.click(screen.getByRole('button', { name: 'Fang' }))

    expect(screen.getByRole('heading', { name: /Parent Progress/ })).toBeInTheDocument()
    expect(screen.getByText(/Wrong-question queue/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Cindy progress metrics/)).toBeInTheDocument()
  })
})
