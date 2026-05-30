import {
  clearStudyDatabaseScope,
  type StudyResetScope,
} from '@/lib/study/postgres-actions'

export async function POST(request: Request) {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !process.env.DATABASE_URL) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  if (process.env.BIOBLOOM_ENABLE_ADMIN_RESET !== 'true') {
    return Response.json({ error: 'Admin reset is disabled for this deployment.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!isResetScopeBody(body)) {
    return Response.json({ error: 'Invalid admin reset scope.' }, { status: 400 })
  }

  await clearStudyDatabaseScope(process.env.DATABASE_URL, body.scope)
  return Response.json({ scope: body.scope, status: 'cleared' })
}

function isResetScopeBody(value: unknown): value is { scope: StudyResetScope } {
  if (!value || typeof value !== 'object') return false

  const scope = (value as Record<string, unknown>).scope
  return scope === 'all' || scope === 'questions' || scope === 'study'
}
