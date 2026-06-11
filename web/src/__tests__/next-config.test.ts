import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config'

describe('next dev config', () => {
  it('allows local 127.0.0.1 development origin so the client hydrates', () => {
    expect(nextConfig.allowedDevOrigins).toContain('127.0.0.1')
  })

  it('includes raw USABO markdown assets in the content asset route trace', () => {
    expect(nextConfig.outputFileTracingRoot).toBeTypeOf('string')
    expect(nextConfig.outputFileTracingIncludes).toEqual({
      '/api/content-assets/\\[\\.\\.\\.path\\]': [
        '../raw/usabo-open-exam/markdown/**/images/**/*',
      ],
    })
  })

  it('sets a revalidating public cache header for generated static study content', async () => {
    await expect(nextConfig.headers?.()).resolves.toContainEqual({
      source: '/study-content/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=3600, stale-while-revalidate=86400',
        },
      ],
    })
  })
})
