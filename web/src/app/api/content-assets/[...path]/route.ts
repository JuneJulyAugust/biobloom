import { readFile } from 'node:fs/promises'
import path from 'node:path'

const allowedAssetRoots = ['raw/usabo-open-exam/markdown']

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const params = await context.params
  const requestedPath = params.path.join('/')

  if (!allowedAssetRoots.some((root) => requestedPath.startsWith(`${root}/`))) {
    return new Response('Not found', { status: 404 })
  }

  const repoRoot = path.resolve(process.cwd(), '..')
  const assetPath = path.resolve(repoRoot, requestedPath)
  const relativePath = path.relative(repoRoot, assetPath)

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return new Response('Not found', { status: 404 })
  }

  try {
    const bytes = await readFile(assetPath)
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': contentTypeForPath(assetPath),
        'Cache-Control': 'private, max-age=3600',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}

function contentTypeForPath(filePath: string) {
  const extension = path.extname(filePath).toLowerCase()

  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg'
  if (extension === '.png') return 'image/png'
  if (extension === '.webp') return 'image/webp'
  if (extension === '.gif') return 'image/gif'

  return 'application/octet-stream'
}
