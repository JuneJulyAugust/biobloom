import { clearStudyDatabase } from '@/lib/study/postgres-actions'

export async function POST() {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !process.env.DATABASE_URL) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  await clearStudyDatabase(process.env.DATABASE_URL)
  return Response.json({ status: 'cleared' })
}
