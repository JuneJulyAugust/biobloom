import { clearStudyDatabase } from '@/lib/study/postgres-actions'

export async function POST() {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !process.env.DATABASE_URL) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  if (process.env.BIOBLOOM_ENABLE_ADMIN_RESET !== 'true') {
    return Response.json({ error: 'Admin reset is disabled for this deployment.' }, { status: 403 })
  }

  await clearStudyDatabase(process.env.DATABASE_URL)
  return Response.json({ status: 'cleared' })
}
