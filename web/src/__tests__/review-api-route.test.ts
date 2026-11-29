import { afterEach, describe, expect, it, vi } from 'vitest'

import { GET, POST } from '@/app/api/study/review/route'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('/api/study/review route', () => {
  it('returns 503 when postgres data source is not configured', async () => {
    vi.stubEnv('BIOBLOOM_DATA_SOURCE', 'mock')
    const getRes = await GET(new Request('http://localhost/api/study/review?studentId=student-demo&date=2026-12-01'))
    expect(getRes.status).toBe(503)

    const postRes = await POST(
      new Request('http://localhost/api/study/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'record_event' }),
      }),
    )
    expect(postRes.status).toBe(503)
  })

  it('rejects invalid payloads with 400 when postgres is configured', async () => {
    vi.stubEnv('BIOBLOOM_DATA_SOURCE', 'postgres')
    vi.stubEnv('DATABASE_URL', 'postgres://localhost/test')

    const missingStudent = await GET(new Request('http://localhost/api/study/review?date=2026-12-01'))
    expect(missingStudent.status).toBe(400)

    const badAction = await POST(
      new Request('http://localhost/api/study/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unknown' }),
      }),
    )
    expect(badAction.status).toBe(400)

    const badEvent = await POST(
      new Request('http://localhost/api/study/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'record_event', studentId: 'student-demo' }),
      }),
    )
    expect(badEvent.status).toBe(400)
  })
})
