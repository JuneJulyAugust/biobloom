import { describe, expect, it } from 'vitest'

import {
  createSiteAccessToken,
  isSiteAccessTokenValid,
  resolveSiteAccessConfig,
  sanitizeSiteAccessReturnPath,
} from '@/lib/auth/site-access'

describe('site access gate', () => {
  it('stays disabled for local development unless a password is configured', () => {
    expect(resolveSiteAccessConfig({}).state).toBe('disabled')
    expect(
      resolveSiteAccessConfig({
        BIOBLOOM_DATA_SOURCE: 'postgres',
      }).state,
    ).toBe('disabled')
  })

  it('requires a password for public Vercel Postgres deployments', () => {
    expect(
      resolveSiteAccessConfig({
        BIOBLOOM_DATA_SOURCE: 'postgres',
        VERCEL: '1',
      }),
    ).toEqual({ state: 'missing-required' })
  })

  it('enables access when a password is configured', () => {
    expect(
      resolveSiteAccessConfig({
        BIOBLOOM_SITE_PASSWORD: ' matcha-pass ',
      }),
    ).toEqual({ state: 'enabled', password: 'matcha-pass' })
  })

  it('validates only the token derived from the configured password', async () => {
    const token = await createSiteAccessToken('matcha-pass')

    await expect(isSiteAccessTokenValid(token, 'matcha-pass')).resolves.toBe(true)
    await expect(isSiteAccessTokenValid(token, 'wrong-pass')).resolves.toBe(false)
    await expect(isSiteAccessTokenValid('v1.not-the-token', 'matcha-pass')).resolves.toBe(false)
  })

  it('keeps access redirects inside this site', () => {
    expect(sanitizeSiteAccessReturnPath('/?chapter=ch05')).toBe('/?chapter=ch05')
    expect(sanitizeSiteAccessReturnPath('//evil.example')).toBe('/')
    expect(sanitizeSiteAccessReturnPath('https://evil.example')).toBe('/')
    expect(sanitizeSiteAccessReturnPath('/site-access?next=/')).toBe('/')
  })
})
