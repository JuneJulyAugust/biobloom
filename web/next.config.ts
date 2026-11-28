import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { reviewTextbookAssetPaths } from './src/lib/review/textbook-assets'

const webRoot = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', '192.168.2.74'],
  async headers() {
    return [
      {
        source: '/study-content/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ]
  },
  outputFileTracingRoot: path.resolve(webRoot, '..'),
  outputFileTracingIncludes: {
    '/api/content-assets/\\[\\.\\.\\.path\\]': [
      '../raw/usabo-open-exam/markdown/**/images/**/*',
      ...Array.from(reviewTextbookAssetPaths, (assetPath) => `../${assetPath}`),
    ],
    '/api/study/review/content': ['src/content/review/**/*.json'],
    '/api/study/review/tutor': ['src/content/review/**/*.json'],
  },
}

export default nextConfig
