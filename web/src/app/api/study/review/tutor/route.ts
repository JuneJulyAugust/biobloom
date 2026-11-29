import path from 'node:path'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { loadReviewCorpus } from '@/lib/review/load-review-corpus'
import { indexTransferSets } from '@/lib/review/transfer-ladder'
import { createTransferMcpServer } from '@/lib/review/transfer-mcp-server'

let curriculum: Promise<ReturnType<typeof indexTransferSets>> | undefined

function readCurriculum() {
  return loadReviewCorpus(path.join(process.cwd(), 'src/content/review')).then(indexTransferSets)
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) {
    const page = URL.canParse(origin) ? new URL(origin) : null
    if (!page || !['https:', 'http:'].includes(page.protocol) || page.host !== request.headers.get('host')) {
      return new Response('This tutor accepts same-origin browser requests.', { status: 403 })
    }
  }
  const sets = process.env.NODE_ENV === 'development' ? readCurriculum() : (curriculum ??= readCurriculum().catch((error) => {
    curriculum = undefined
    throw error
  }))
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  const server = createTransferMcpServer(await sets)
  await server.connect(transport)
  try {
    return await transport.handleRequest(request)
  } finally {
    await server.close()
  }
}
