import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import SiteAccessPage from '@/app/site-access/page'
import { mockRedirect } from '@/test/setup'

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
})

describe('site access page', () => {
  it('redirects to the requested safe path when the gate is disabled', async () => {
    delete process.env.BIOBLOOM_SITE_PASSWORD
    delete process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD
    delete process.env.VERCEL

    await expect(
      SiteAccessPage({
        searchParams: Promise.resolve({ next: '/?chapter=ch05' }),
      }),
    ).rejects.toThrow('NEXT_REDIRECT:/?chapter=ch05')
    expect(mockRedirect).toHaveBeenCalledWith('/?chapter=ch05')
  })

  it('shows a deployment configuration error when password protection is required but missing', async () => {
    process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD = 'true'
    delete process.env.BIOBLOOM_SITE_PASSWORD

    render(await SiteAccessPage())

    expect(screen.getByRole('alert')).toHaveTextContent(
      'BIOBLOOM_SITE_PASSWORD is required before this deployment can show study content.',
    )
    expect(screen.queryByLabelText('Site password')).not.toBeInTheDocument()
  })

  it('renders the password form with a sanitized return path and wrong-password feedback', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    render(
      await SiteAccessPage({
        searchParams: Promise.resolve({
          error: '1',
          next: 'https://evil.example',
        }),
      }),
    )

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(screen.getByLabelText('Site password')).toBeInTheDocument()
    expect(screen.getByDisplayValue('/')).toHaveAttribute('name', 'returnTo')
    expect(screen.getByRole('alert')).toHaveTextContent('That password did not match.')
  })

  it('renders the password form without error feedback for a normal protected page visit', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    render(
      await SiteAccessPage({
        searchParams: Promise.resolve({ next: '/?chapter=ch05' }),
      }),
    )

    expect(screen.getByLabelText('Site password')).toBeInTheDocument()
    expect(screen.getByDisplayValue('/?chapter=ch05')).toHaveAttribute('name', 'returnTo')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
