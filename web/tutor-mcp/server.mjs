import { fileURLToPath } from 'node:url'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { loadReviewCorpus } from '../src/lib/review/load-review-corpus.ts'
import { indexTransferSets } from '../src/lib/review/transfer-ladder.ts'
import { createTransferMcpServer } from '../src/lib/review/transfer-mcp-server.ts'

const corpus = await loadReviewCorpus(fileURLToPath(new URL('../src/content/review/', import.meta.url)))
await createTransferMcpServer(indexTransferSets(corpus)).connect(new StdioServerTransport())
