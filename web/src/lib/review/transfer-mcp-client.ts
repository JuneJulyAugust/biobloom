import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import type { LadderAim, TransferAddress } from './transfer-ladder'

let connection: Promise<Client> | undefined
const requestTimeout = 5000

export async function requestTransferRung(originId: string, current: TransferAddress, seen: TransferAddress[], aim: LadderAim) {
  // A slow or unreachable tutor must release the progress button back to the authored deck.
  connection ??= (async () => {
    const client = new Client({ name: 'biobloom-study', version: '1.0.0' })
    try {
      const transport = new StreamableHTTPClientTransport(new URL('/api/study/review/tutor', location.origin))
      await client.connect(transport, { timeout: requestTimeout })
      return client
    } catch (error) {
      await client.close()
      throw error
    }
  })()
  const pending = connection
  try {
    const client = await pending
    const reply = await client.callTool({ name: 'next_transfer_rung', arguments: { origin_id: originId, current, seen, aim } }, undefined, { timeout: requestTimeout })
    const item = reply.structuredContent
    if (reply.isError || !item || typeof item !== 'object' || !('set_id' in item) || !('question_number' in item) || !('cue' in item) || typeof item.set_id !== 'string' || typeof item.question_number !== 'number' || !Number.isInteger(item.question_number) || typeof item.cue !== 'string') return
    return { set_id: item.set_id, question_number: item.question_number, cue: item.cue }
  } catch (error) {
    if (connection === pending) {
      connection = undefined
      await pending.then((client) => client.close(), () => {})
    }
    throw error
  }
}
