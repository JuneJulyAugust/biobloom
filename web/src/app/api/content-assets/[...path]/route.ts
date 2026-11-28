import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { CAMPBELL_FIGURE_ROOT, reviewTextbookAssetPaths } from '@/lib/review/textbook-assets'

const examAssetRoot = 'raw/usabo-open-exam/markdown'

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const params = await context.params
  const requestedPath = params.path.join('/')
  const allowedRoot = reviewTextbookAssetPaths.has(requestedPath) ? CAMPBELL_FIGURE_ROOT
    : requestedPath.startsWith(`${examAssetRoot}/`) ? examAssetRoot : undefined

  if (!allowedRoot) {
    return new Response('Not found', { status: 404 })
  }

  const relativeAssetPath = requestedPath.slice(allowedRoot.length + 1)

  for (const assetRoot of assetRootCandidates(allowedRoot)) {
    const assetPath = path.resolve(/* turbopackIgnore: true */ assetRoot, relativeAssetPath)

    if (!isInsidePath(assetPath, assetRoot)) {
      return new Response('Not found', { status: 404 })
    }

    try {
      const bytes = await readFile(assetPath)
      return new Response(new Uint8Array(bytes), {
        headers: {
          'Content-Type': contentTypeForPath(assetPath),
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    } catch {
      // The deployed bundle may use a different working directory than local dev.
    }
  }

  return new Response('Not found', { status: 404 })
}

function assetRootCandidates(allowedRoot: string) {
  return uniquePaths([
    path.resolve(/* turbopackIgnore: true */ process.cwd(), '..', allowedRoot),
    path.resolve(/* turbopackIgnore: true */ process.cwd(), allowedRoot),
  ])
}

function uniquePaths(paths: string[]) {
  return [...new Set(paths)]
}

function isInsidePath(filePath: string, rootPath: string) {
  const relativePath = path.relative(rootPath, filePath)
  return (
    relativePath !== '' &&
    relativePath !== '..' &&
    !relativePath.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativePath)
  )
}

function contentTypeForPath(filePath: string) {
  const extension = path.extname(filePath).toLowerCase()

  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg'
  if (extension === '.png') return 'image/png'
  if (extension === '.webp') return 'image/webp'
  if (extension === '.gif') return 'image/gif'

  return 'application/octet-stream'
}
