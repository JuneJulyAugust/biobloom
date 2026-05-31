import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/content-assets/[...path]/route'

const repoRoot = path.resolve(import.meta.dirname, '../../..')

afterEach(() => {
  vi.restoreAllMocks()
})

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

  it('serves traced assets when the runtime working directory is the repository root', async () => {
    vi.spyOn(process, 'cwd').mockReturnValue(repoRoot)

    const response = await GET(new Request('http://localhost/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png'), {
      params: Promise.resolve({
        path: ['raw', 'usabo-open-exam', 'markdown', '2013', 'images', 'page02_image01.png'],
      }),
    })
    const bytes = new Uint8Array(await response.arrayBuffer())

    expect(response.status).toBe(200)
    expect(bytes.byteLength).toBe(3645)
    expect([...bytes.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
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
