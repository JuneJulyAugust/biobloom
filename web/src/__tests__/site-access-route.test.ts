import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it } from 'vitest'

import { POST } from '@/app/api/site-access/route'
import { siteAccessCookieName } from '@/lib/auth/site-access'

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
})

describe('site access route', () => {
  it('fails closed when a public deployment requires a missing password', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.VERCEL = '1'
    delete process.env.BIOBLOOM_SITE_PASSWORD

    const response = await POST(siteAccessRequest({ password: 'anything', returnTo: '/' }))

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      error: 'BIOBLOOM_SITE_PASSWORD is required for this deployment.',
    })
  })

  it('redirects through safely when the gate is disabled for local development', async () => {
    delete process.env.BIOBLOOM_SITE_PASSWORD
    delete process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD
    delete process.env.VERCEL

    const response = await POST(siteAccessRequest({ returnTo: '/?chapter=ch05' }))

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('http://localhost/?chapter=ch05')
  })

  it('keeps wrong-password retries on the local site and preserves only safe return paths', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    const response = await POST(
      siteAccessRequest({ password: 'wrong', returnTo: 'https://evil.example' }),
    )
    const location = new URL(response.headers.get('location') ?? '')

    expect(response.status).toBe(303)
    expect(location.origin).toBe('http://localhost')
    expect(location.pathname).toBe('/site-access')
    expect(location.searchParams.get('error')).toBe('1')
    expect(location.searchParams.get('next')).toBe('/')
  })

  it('sets an http-only access cookie after the correct password', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    const response = await POST(
      siteAccessRequest({ password: 'matcha-pass', returnTo: '/?chapter=ch15' }),
    )

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('http://localhost/?chapter=ch15')
    expect(response.headers.get('set-cookie')).toContain(`${siteAccessCookieName}=v1.`)
    expect(response.headers.get('set-cookie')).toContain('HttpOnly')
    expect(response.headers.get('set-cookie')).toContain('SameSite=lax')
  })
})

function siteAccessRequest(fields: Record<string, string>) {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value)
  }

  return new NextRequest('http://localhost/api/site-access', {
    body: formData,
    method: 'POST',
  })
}
