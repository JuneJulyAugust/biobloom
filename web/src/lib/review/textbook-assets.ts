import catalog from '../../content/review/concept-lessons.json'

export const CAMPBELL_FIGURE_ROOT = 'raw/campbell-12e/figures'
const assetUrlPrefix = '/api/content-assets/'

export const reviewTextbookAssetPaths = new Set(
  Object.values(catalog.lessons)
    .map((lesson) => lesson.figure.src)
    .filter((src) => src.startsWith(`${assetUrlPrefix}${CAMPBELL_FIGURE_ROOT}/`))
    .map((src) => src.slice(assetUrlPrefix.length)),
)
