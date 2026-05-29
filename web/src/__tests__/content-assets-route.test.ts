import { describe, expect, it } from 'vitest'

import { GET } from '@/app/api/content-assets/[...path]/route'

describe('content asset route', () => {
  it('serves allowed private image assets with the expected content type', async () => {
    const response = await GET(new Request('http://localhost/api/content-assets/raw/usabo-open-exam/markdown/2012/images/page01_image01.png'), {
      params: Promise.resolve({
        path: ['raw', 'usabo-open-exam', 'markdown', '2012', 'images', 'page01_image01.png'],
      }),
    })

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('image/png')
    expect(response.headers.get('Cache-Control')).toBe('private, max-age=3600')
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(0)
  })

  it('rejects assets outside the allowed raw USABO Markdown root', async () => {
    const response = await GET(new Request('http://localhost/api/content-assets/wiki/campbell-12e/ch05/index.md'), {
      params: Promise.resolve({
        path: ['wiki', 'campbell-12e', 'ch05-the-structure-and-function-of-large-biological-molecules', 'index.md'],
      }),
    })

    expect(response.status).toBe(404)
  })

  it('rejects path traversal attempts that start with an allowed prefix', async () => {
    const response = await GET(new Request('http://localhost/api/content-assets/raw/usabo-open-exam/markdown/../../../web/package.json'), {
      params: Promise.resolve({
        path: ['raw', 'usabo-open-exam', 'markdown', '..', '..', '..', 'web', 'package.json'],
      }),
    })

    expect(response.status).toBe(404)
  })
})
