import { afterEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/api/admin/reset/route'

const resetActions = vi.hoisted(() => ({
  clearChapterAnswers: vi.fn(),
  clearStudyDatabase: vi.fn(),
  clearStudyDatabaseScope: vi.fn(),
}))

vi.mock('@/lib/study/postgres-actions', () => resetActions)

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
  resetActions.clearChapterAnswers.mockReset()
  resetActions.clearStudyDatabase.mockReset()
  resetActions.clearStudyDatabaseScope.mockReset()
})

describe('admin reset route', () => {
  it.each([undefined, 'false', 'true'])('allows chapter-only resets with bulk reset setting %s', async (setting) => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://localhost/biobloom_dev'
    if (setting === undefined) delete process.env.BIOBLOOM_ENABLE_ADMIN_RESET
    else process.env.BIOBLOOM_ENABLE_ADMIN_RESET = setting

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope: 'chapter', chapterId: 'ch15' }),
      method: 'POST',
    }))

    expect(response.status).toBe(200)
    expect(resetActions.clearChapterAnswers).toHaveBeenCalledWith(
      'postgres://localhost/biobloom_dev', 'ch15',
    )
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
    await expect(response.json()).resolves.toEqual({
      scope: 'chapter', chapterId: 'ch15', status: 'cleared',
    })
  })

  it.each([undefined, null, '', '   ', 15, {}, []])(
    'rejects invalid chapter ID %j without clearing any data',
    async (chapterId) => {
      process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
      process.env.DATABASE_URL = 'postgres://localhost/biobloom_dev'
      process.env.BIOBLOOM_ENABLE_ADMIN_RESET = 'true'

      const response = await POST(new Request('http://localhost/api/admin/reset', {
        body: JSON.stringify({ scope: 'chapter', chapterId }),
        method: 'POST',
      }))

      expect(response.status).toBe(400)
      expect(resetActions.clearChapterAnswers).not.toHaveBeenCalled()
      expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
    },
  )

  it('requires PostgreSQL even for chapter-only resets', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'mock'
    process.env.DATABASE_URL = 'postgres://localhost/biobloom_dev'
    delete process.env.BIOBLOOM_ENABLE_ADMIN_RESET

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope: 'chapter', chapterId: 'ch15' }),
      method: 'POST',
    }))

    expect(response.status).toBe(503)
    expect(resetActions.clearChapterAnswers).not.toHaveBeenCalled()
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
  })

  it('rejects resets when PostgreSQL is not configured', async () => {
    delete process.env.BIOBLOOM_DATA_SOURCE
    delete process.env.DATABASE_URL
    process.env.BIOBLOOM_ENABLE_ADMIN_RESET = 'true'

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope: 'study' }),
      method: 'POST',
    }))

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      error: 'PostgreSQL data source is not configured.',
    })
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
  })

  it.each(['study', 'questions', 'all'])('rejects the %s reset unless the deployment explicitly enables bulk resets', async (scope) => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://example.invalid/biobloom'
    delete process.env.BIOBLOOM_ENABLE_ADMIN_RESET

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope }),
      method: 'POST',
    }))

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      error: 'Admin reset is disabled for this deployment.',
    })
    expect(resetActions.clearChapterAnswers).not.toHaveBeenCalled()
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
  })

  it('rejects unknown reset scopes before touching the database', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://example.invalid/biobloom'
    process.env.BIOBLOOM_ENABLE_ADMIN_RESET = 'true'

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope: 'everything' }),
      method: 'POST',
    }))

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: 'Invalid admin reset scope.',
    })
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
  })

  it('rejects malformed JSON reset requests before touching the database', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://example.invalid/biobloom'
    process.env.BIOBLOOM_ENABLE_ADMIN_RESET = 'true'

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: '{',
      method: 'POST',
    }))

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: 'Invalid admin reset scope.',
    })
    expect(resetActions.clearStudyDatabaseScope).not.toHaveBeenCalled()
  })

  it.each(['study', 'questions', 'all'] as const)(
    'passes the %s reset scope to the database action',
    async (scope) => {
      process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
      process.env.DATABASE_URL = 'postgres://localhost/biobloom_dev'
      process.env.BIOBLOOM_ENABLE_ADMIN_RESET = 'true'
      resetActions.clearStudyDatabaseScope.mockResolvedValue(undefined)

      const response = await POST(new Request('http://localhost/api/admin/reset', {
        body: JSON.stringify({ scope }),
        method: 'POST',
      }))

      expect(response.status).toBe(200)
      expect(resetActions.clearStudyDatabaseScope).toHaveBeenCalledWith(
        'postgres://localhost/biobloom_dev',
        scope,
      )
      await expect(response.json()).resolves.toEqual({ scope, status: 'cleared' })
    },
  )
})
