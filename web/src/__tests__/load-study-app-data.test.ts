import { afterEach, describe, expect, it, vi } from 'vitest'

const postgresLoader = vi.hoisted(() => ({
  loadPostgresStudyAppData: vi.fn(),
}))

const staticContent = vi.hoisted(() => ({
  loadStaticStudyAppData: vi.fn(),
}))

vi.mock('@/lib/study/postgres-study-data', () => postgresLoader)
vi.mock('@/lib/study/static-study-content', () => staticContent)

const originalEnvironment = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnvironment }
  postgresLoader.loadPostgresStudyAppData.mockReset()
  staticContent.loadStaticStudyAppData.mockReset()
})

describe('study app data loader', () => {
  it('uses Markdown-backed mock data unless PostgreSQL is explicitly selected', async () => {
    delete process.env.BIOBLOOM_DATA_SOURCE
    delete process.env.DATABASE_URL

    const { loadStudyAppData } = await import('@/lib/study/load-study-app-data')
    const data = await loadStudyAppData()

    expect(data.chapters.length).toBeGreaterThan(0)
    expect(data.parentProgress.students[0].studentName).toBe('Cindy')
    expect(postgresLoader.loadPostgresStudyAppData).not.toHaveBeenCalled()
  })

  it('fails loudly when PostgreSQL mode has no database URL', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    delete process.env.DATABASE_URL

    const { loadStudyAppData } = await import('@/lib/study/load-study-app-data')

    await expect(loadStudyAppData()).rejects.toThrow(
      'DATABASE_URL is required when BIOBLOOM_DATA_SOURCE=postgres',
    )
  })

  it('delegates to PostgreSQL when the data source and database URL are configured', async () => {
    process.env.BIOBLOOM_DATA_SOURCE = 'postgres'
    process.env.DATABASE_URL = 'postgres://localhost/biobloom_dev'
    const staticStudyData = {
      chapters: [],
      parentProgress: { parentId: 'parent-demo', students: [] },
    }
    staticContent.loadStaticStudyAppData.mockReturnValue(staticStudyData)
    postgresLoader.loadPostgresStudyAppData.mockResolvedValue({
      chapters: [],
      parentProgress: { parentId: 'parent-demo', students: [] },
    })

    const { loadStudyAppData } = await import('@/lib/study/load-study-app-data')
    const data = await loadStudyAppData()

    expect(data).toEqual({
      chapters: [],
      parentProgress: { parentId: 'parent-demo', students: [] },
    })
    expect(postgresLoader.loadPostgresStudyAppData).toHaveBeenCalledWith(
      'postgres://localhost/biobloom_dev',
      staticStudyData,
    )
  })
})
