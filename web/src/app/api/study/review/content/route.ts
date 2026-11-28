import path from 'node:path'

import { loadReviewCorpus } from '@/lib/review/load-review-corpus'

export const dynamic = 'force-dynamic'

export async function GET() {
  const corpus = await loadReviewCorpus(path.join(process.cwd(), 'src/content/review'))
  return Response.json(corpus)
}
