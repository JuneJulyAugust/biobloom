import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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
  async rewrites() {
    return [
      {
        source: '/api/content-assets/raw/campbell-12e/figures/:name(page_\\d{4}_fig_\\d+).png',
        destination: '/review/textbooks/campbell/:name.webp',
      },
      {
        source: '/review/physiology/vander-12-14-cardiac-excitation.png',
        destination: '/review/physiology/vander-12-14-cardiac-excitation.webp',
      },
      {
        source: '/review/genetics/fish.png',
        destination: '/review/genetics/fish.webp',
      },
    ]
  },
  outputFileTracingRoot: path.resolve(webRoot, '..'),
  outputFileTracingIncludes: {
    '/api/content-assets/\\[\\.\\.\\.path\\]': [
      '../raw/usabo-open-exam/markdown/**/images/**/*',
    ],
    '/api/study/review/content': ['src/content/review/**/*.json'],
    '/api/study/review/tutor': ['src/content/review/**/*.json'],
  },
}

export default nextConfig
