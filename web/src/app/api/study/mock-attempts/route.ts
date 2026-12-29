import { z } from 'zod'

import { findMockSessionById } from '@/lib/auth/mock-session'
import { attemptKey, isMockAttempt } from '@/lib/study/mock-attempt-storage'
import { isOriginal, mockCatalog } from '@/lib/study/mock-schedule'
import { validRetestPauses, type MockAttempt } from '@/lib/study/open-mock'
import { loadMockAttempts, saveMockAttempt } from '@/lib/study/postgres-mock-attempts'

const responseHeaders = { 'Cache-Control': 'private, no-store' }
const mockWrite = z.strictObject({
  paperKey: z.string(),
  revision: z.int().nonnegative(),
  saveId: z.uuid(),
  editedAt: z.int().nonnegative(),
  attempt: z.custom<MockAttempt>(isMockAttempt).nullable(),
}).refine(({ paperKey, attempt, editedAt }) => {
  const paper = mockCatalog.find(({ id }) => attemptKey(id) === paperKey)
  if (!paper) return false
  if (!attempt) return true
  if (attempt.edition && isOriginal(paper.id) !== (attempt.edition === 'original-2027')) return false
  if (attempt.pauseEvents && (paperKey !== 'dec-retest' || !validRetestPauses(attempt, editedAt))) return false
  const ids = [attempt.currentQuestionId, ...attempt.flagged, ...Object.keys(attempt.answers), ...Object.keys(attempt.review ?? {})]
  return Number.isSafeInteger(attempt.startedAt) && attempt.startedAt > 0 &&
    (attempt.submittedAt === undefined || (Number.isSafeInteger(attempt.submittedAt) && attempt.submittedAt >= attempt.startedAt)) &&
    ids.every(id => (id.startsWith(paper.id + '-Q') || (/^\d{4}$/.test(paper.id) && id.startsWith(paper.id + '-paper-Q'))) &&
      /^[a-z0-9-]+-Q[A-Za-z0-9]+$/.test(id))
})

function destination(request: Request) {
  const databaseUrl = process.env.DATABASE_URL
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !databaseUrl) {
    return Response.json({ error: 'Mock sync is unavailable.' }, { status: 503 })
  }
  const studentId = new URL(request.url).searchParams.get('studentId')
  if (!studentId || findMockSessionById(studentId)?.role !== 'student') {
    return Response.json({ error: 'Unknown student.' }, { status: 400 })
  }
  return { databaseUrl, studentId }
}

export async function GET(request: Request) {
  const target = destination(request)
  if (target instanceof Response) return target
  return Response.json(await loadMockAttempts(target.databaseUrl, target.studentId), { headers: responseHeaders })
}

export async function POST(request: Request) {
  const target = destination(request)
  if (target instanceof Response) return target
  const body = request.headers.get('content-type')?.split(';')[0] === 'application/json'
    ? await request.json().catch(() => null) : null
  const parsed = mockWrite.safeParse(body)
  if (!parsed.success) return Response.json({ error: 'Invalid mock attempt.' }, { status: 400 })
  const result = await saveMockAttempt(target.databaseUrl, target.studentId, parsed.data)
  return Response.json(result, { status: 'conflict' in result ? 409 : 200, headers: responseHeaders })
}
