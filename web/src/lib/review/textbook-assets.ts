import catalog from '../../content/review/concept-lessons.json'

export const CAMPBELL_FIGURE_ROOT = 'raw/campbell-12e/figures'
const assetUrlPrefix = '/api/content-assets/'

export const reviewTextbookAssetPaths = new Set([
  ...Object.values(catalog.lessons)
    .map((lesson) => lesson.figure.src)
    .filter((src) => src.startsWith(`${assetUrlPrefix}${CAMPBELL_FIGURE_ROOT}/`))
    .map((src) => src.slice(assetUrlPrefix.length)),
  ...[
    'page_0109_fig_1.png',
    'page_0196_fig_1.png',
    'page_0370_fig_1.png',
    'page_0771_fig_1.png',
    'page_1216_fig_1.png',
    'page_1222_fig_1.png',
    'page_1247_fig_2.png',
  ].map((name) => `${CAMPBELL_FIGURE_ROOT}/${name}`),
])
