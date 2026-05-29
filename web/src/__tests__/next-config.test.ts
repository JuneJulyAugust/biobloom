import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config'

describe('next dev config', () => {
  it('allows local 127.0.0.1 development origin so the client hydrates', () => {
    expect(nextConfig.allowedDevOrigins).toContain('127.0.0.1')
  })
})
