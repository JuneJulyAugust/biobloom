import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config'

describe('next dev config', () => {
  it('allows local 127.0.0.1 development origin so the client hydrates', () => {
    expect(nextConfig.allowedDevOrigins).toContain('127.0.0.1')
  })

  it('traces exam figures and the review catalog for the API routes', () => {
    expect(nextConfig.outputFileTracingRoot).toBeTypeOf('string')
    const assets = nextConfig.outputFileTracingIncludes?.['/api/content-assets/\\[\\.\\.\\.path\\]']
    expect(assets).toContain('../raw/usabo-open-exam/markdown/**/images/**/*')
    expect(nextConfig.outputFileTracingIncludes?.['/api/study/review/content']).toContain('src/content/review/**/*.json')
    expect(nextConfig.outputFileTracingIncludes?.['/api/study/review/tutor']).toContain('src/content/review/**/*.json')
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
