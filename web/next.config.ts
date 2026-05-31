import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', '192.168.2.74'],
  outputFileTracingRoot: path.resolve(webRoot, '..'),
  outputFileTracingIncludes: {
    '/api/content-assets/\\[\\.\\.\\.path\\]': [
      '../raw/usabo-open-exam/markdown/**/images/**/*',
    ],
  },
}

export default nextConfig
