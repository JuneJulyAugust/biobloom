import { afterEach, describe, expect, it } from 'vitest'

import { POST } from '@/app/api/admin/reset/route'

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
})

describe('admin reset route', () => {
  it('rejects reset unless the deployment explicitly enables it', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://example.invalid/biobloom'
    delete process.env.BIOBLOOM_ENABLE_ADMIN_RESET

    const response = await POST()

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      error: 'Admin reset is disabled for this deployment.',
    })
  })
})
