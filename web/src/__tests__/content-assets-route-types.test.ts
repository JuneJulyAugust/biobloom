import { afterEach, describe, expect, it, vi } from 'vitest'

const filesystem = vi.hoisted(() => ({
  readFile: vi.fn(),
}))

vi.mock('node:fs/promises', () => ({
  default: filesystem,
  readFile: filesystem.readFile,
}))

afterEach(() => {
  filesystem.readFile.mockReset()
})

describe('content asset route content types', () => {
  it.each([
    ['figure.jpg', 'image/jpeg'],
    ['figure.webp', 'image/webp'],
    ['animation.gif', 'image/gif'],
    ['molecule.bin', 'application/octet-stream'],
  ])('serves %s with %s', async (fileName, expectedContentType) => {
    filesystem.readFile.mockResolvedValue(Buffer.from('asset-bytes'))
    const { GET } = await import('@/app/api/content-assets/[...path]/route')

    const response = await GET(assetRequest(fileName), {
      params: Promise.resolve({
        path: ['raw', 'usabo-open-exam', 'markdown', '2012', 'images', fileName],
      }),
    })

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe(expectedContentType)
    await expect(response.arrayBuffer()).resolves.toHaveProperty('byteLength', 11)
  })

  it('returns 404 when an allowed asset cannot be read', async () => {
    filesystem.readFile.mockRejectedValue(new Error('missing file'))
    const { GET } = await import('@/app/api/content-assets/[...path]/route')

    const response = await GET(assetRequest('missing.png'), {
      params: Promise.resolve({
        path: ['raw', 'usabo-open-exam', 'markdown', '2012', 'images', 'missing.png'],
      }),
    })

    expect(response.status).toBe(404)
    await expect(response.text()).resolves.toBe('Not found')
  })
})

function assetRequest(fileName: string) {
  return new Request(
    `http://localhost/api/content-assets/raw/usabo-open-exam/markdown/2012/images/${fileName}`,
  )
}
