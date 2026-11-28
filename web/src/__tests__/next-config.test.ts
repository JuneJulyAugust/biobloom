import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config'

describe('next dev config', () => {
  it('allows local 127.0.0.1 development origin so the client hydrates', () => {
    expect(nextConfig.allowedDevOrigins).toContain('127.0.0.1')
  })

  it('traces exam figures, selected textbook figures, and the review catalog', () => {
    expect(nextConfig.outputFileTracingRoot).toBeTypeOf('string')
    const assets = nextConfig.outputFileTracingIncludes?.['/api/content-assets/\\[\\.\\.\\.path\\]']
    expect(assets).toContain('../raw/usabo-open-exam/markdown/**/images/**/*')
    expect(assets).toContain('../raw/campbell-12e/figures/page_0996_fig_1.png')
    expect(assets?.filter((asset) => asset.includes('campbell-12e')).every((asset) => /\/page_\d{4}_fig_\d+\.png$/.test(asset))).toBe(true)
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
