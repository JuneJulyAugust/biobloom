import { afterEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/api/admin/reset/route'

const resetActions = vi.hoisted(() => ({
  clearStudyDatabase: vi.fn(),
  clearStudyDatabaseScope: vi.fn(),
}))

vi.mock('@/lib/study/postgres-actions', () => resetActions)

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
  resetActions.clearStudyDatabase.mockReset()
  resetActions.clearStudyDatabaseScope.mockReset()
})

describe('admin reset route', () => {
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

  it('rejects reset unless the deployment explicitly enables it', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://example.invalid/biobloom'
    delete process.env.BIOBLOOM_ENABLE_ADMIN_RESET

    const response = await POST(new Request('http://localhost/api/admin/reset', {
      body: JSON.stringify({ scope: 'all' }),
      method: 'POST',
    }))

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      error: 'Admin reset is disabled for this deployment.',
    })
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
