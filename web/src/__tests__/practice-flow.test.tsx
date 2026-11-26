import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import Page from '@/app/page'
import { signInAs } from '@/test/sign-in'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('practice flow', () => {
  it('reveals hints, accepts an answer, and shows explanation feedback', async () => {
    const user = userEvent.setup()
    stubPrototypeAttemptFallback()
    render(await Page())
    await signInAs(user, 'cindy')
    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    await user.click(screen.getByRole('button', { name: /Show hint/ }))

    expect(screen.getByText(/Orient/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(screen.getByRole('heading', { name: 'Correct' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Question analysis' })).toBeInTheDocument()
    expect(screen.getByText('Correct answer')).toBeInTheDocument()
    expect(screen.getByText('Primary means amino acid sequence.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Show hint/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Reasoning walkthrough' }))
    expect(screen.queryByRole('heading', { name: 'Reasoning walkthrough' })).not.toBeInTheDocument()
    expect(screen.getByText(/Primary structure is the linear amino acid sequence/)).toBeInTheDocument()
    expect(screen.getByText(/Read more/)).toBeInTheDocument()
    const readMoreLink = screen.getByRole('link', { name: 'Protein Structure Levels' })
    expect(readMoreLink).toHaveAttribute(
      'href',
      '/?chapter=ch05&guide=ch05%2Fprotein-structure-levels',
    )
    expect(readMoreLink).toHaveAttribute('target', '_blank')
  })

  it('gives two initial tries without revealing the correct answer', async () => {
    const user = userEvent.setup()
    stubPrototypeAttemptFallback()
    render(await Page())
    await signInAs(user, 'cindy')
    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    await user.click(screen.getByRole('radio', { name: /Secondary structure is the assembly/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.getByText('In plain words')).toBeInTheDocument()
    expect(screen.getByText('Core rule')).toBeInTheDocument()
    expect(screen.getByRole('tabpanel', { name: 'What you need to know' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Word roots / memory hooks' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Try it yourself' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Reasoning walkthrough' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Submit answer/ })).not.toBeInTheDocument()

    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Each option' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Gap check' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Try again/ }))
    expect(screen.getByRole('button', { name: /Submit answer/ })).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Tertiary structure is only the order/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(screen.getByRole('heading', { name: 'Marked for review' })).toBeInTheDocument()
    expect(screen.getByText(/Submit all 6 questions to unlock wrong-question review/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Submit answer/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument()
  })

  it('answers, continues, and moves between questions from the keyboard', async () => {
    const user = userEvent.setup()
    stubPrototypeAttemptFallback()
    render(await Page())
    await signInAs(user, 'cindy')
    await user.click(screen.getByRole('button', { name: 'Start Chapter 5' }))

    await user.keyboard('{ArrowLeft}{Enter}')
    expect(screen.getByRole('heading', { name: 'Question 1 of 6' })).toBeInTheDocument()

    await user.keyboard('b')
    expect(screen.getByRole('radio', { name: /Secondary structure is the assembly/ })).toBeChecked()
    await user.keyboard('a')
    expect(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ })).toBeChecked()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: 'Correct' })).toBeInTheDocument()

    await user.keyboard('b')
    expect(screen.getByRole('radio', { name: /Primary structure is the amino acid sequence/ })).toBeChecked()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: 'Question 2 of 6' })).toBeInTheDocument()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('heading', { name: 'Question 1 of 6' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Continue to question 2/ }))
    expect(screen.getByRole('heading', { name: 'Question 2 of 6' })).toBeInTheDocument()

    await user.keyboard('b{Enter}')
    expect(screen.getByRole('heading', { name: 'Not yet' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Continue to question/ })).not.toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: 'Question 2 of 6' })).toBeInTheDocument()

    await user.keyboard('{ArrowRight}z')
    expect(screen.getByRole('heading', { name: 'Question 3 of 6' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Authored question 6:/ }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('heading', { name: 'Question 6 of 6' })).toBeInTheDocument()
  })
})

function stubPrototypeAttemptFallback() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      json: async () => ({ error: 'PostgreSQL data source is not configured.' }),
      ok: false,
      status: 503,
    }),
  )
}
