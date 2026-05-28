import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Page from '@/app/page'

describe('BioBloom home page', () => {
  it('renders the local prototype heading', async () => {
    render(await Page())

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
  })
})
