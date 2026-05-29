import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { BioBloomLogo } from '@/components/brand'

describe('BioBloom brand components', () => {
  it('renders the compact mark without duplicate wordmark text', () => {
    render(<BioBloomLogo compact />)

    expect(screen.getByLabelText('BioBloom learning mark')).toHaveClass('compact')
    expect(screen.queryByRole('heading', { name: 'BioBloom' })).not.toBeInTheDocument()
  })
})
