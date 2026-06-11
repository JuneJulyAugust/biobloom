import { mockChapters, mockParentProgress } from './mock-data'
import { loadPostgresStudyAppData, type StudyAppData } from './postgres-study-data'

export async function loadStudyAppData(): Promise<StudyAppData> {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres') {
    return {
      chapters: mockChapters,
      parentProgress: mockParentProgress,
    }
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required when BIOBLOOM_DATA_SOURCE=postgres')
  }

  const { loadStaticStudyAppData } = await import('./static-study-content')
  return loadPostgresStudyAppData(process.env.DATABASE_URL, loadStaticStudyAppData())
}
