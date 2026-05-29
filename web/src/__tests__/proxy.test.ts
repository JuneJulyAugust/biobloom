import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it } from 'vitest'

import { createSiteAccessToken, siteAccessCookieName } from '@/lib/auth/site-access'
import { proxy } from '@/proxy'

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
})

describe('site access middleware proxy', () => {
  it('bypasses public gate routes before checking deployment configuration', async () => {
    process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD = 'true'
    delete process.env.BIOBLOOM_SITE_PASSWORD

    const response = await proxy(requestFor('/site-access'))

    expect(response.status).toBe(200)
    expect(response.headers.get('x-middleware-next')).toBe('1')
  })

  it('lets local development continue when the site password gate is disabled', async () => {
    delete process.env.BIOBLOOM_SITE_PASSWORD
    delete process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD
    delete process.env.VERCEL

    const response = await proxy(requestFor('/'))

    expect(response.status).toBe(200)
    expect(response.headers.get('x-middleware-next')).toBe('1')
  })

  it('fails closed when public deployment configuration requires a missing password', async () => {
    process.env.BIOBLOOM_REQUIRE_SITE_PASSWORD = 'true'
    delete process.env.BIOBLOOM_SITE_PASSWORD

    const response = await proxy(requestFor('/'))

    expect(response.status).toBe(503)
    await expect(response.text()).resolves.toBe(
      'BIOBLOOM_SITE_PASSWORD is required for this deployment.',
    )
  })

  it('allows requests with the valid site access cookie', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'
    const token = await createSiteAccessToken('matcha-pass')

    const response = await proxy(requestFor('/?chapter=ch05', {
      cookie: `${siteAccessCookieName}=${token}`,
    }))

    expect(response.status).toBe(200)
    expect(response.headers.get('x-middleware-next')).toBe('1')
  })

  it('returns JSON 401 for private API requests without a valid site token', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    const response = await proxy(requestFor('/api/study/attempts'))

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      error: 'Private site access is required.',
    })
  })

  it('redirects private pages to site access while preserving the safe return path', async () => {
    process.env.BIOBLOOM_SITE_PASSWORD = 'matcha-pass'

    const response = await proxy(requestFor('/?chapter=ch15&question=ch15-AQ003'))
    const location = new URL(response.headers.get('location') ?? '')

    expect(response.status).toBe(307)
    expect(location.pathname).toBe('/site-access')
    expect(location.searchParams.get('next')).toBe('/?chapter=ch15&question=ch15-AQ003')
  })
})

function requestFor(path: string, headers?: HeadersInit) {
  return new NextRequest(`http://localhost${path}`, { headers })
}
