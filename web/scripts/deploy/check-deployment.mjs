import pg from 'pg'

const { Client } = pg

function requiredEnvironment(name) {
  const value = process.env[name]
  if (!value?.trim()) {
    throw new Error(`${name} is required.`)
  }

  return value
}

if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres') {
  throw new Error('BIOBLOOM_DATA_SOURCE must be postgres for deployed environments.')
}

requiredEnvironment('BIOBLOOM_SITE_PASSWORD')

const client = new Client({ connectionString: requiredEnvironment('DATABASE_URL') })
await client.connect()

try {
  const tables = await client.query(`
    select table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_name = any($1)
    order by table_name
  `, [[
    'chapters',
    'mock_attempts',
    'question_analysis_sections',
    'question_attempts',
    'question_choices',
    'question_hints',
    'questions',
    'schema_migrations',
  ]])
  const tableNames = new Set(tables.rows.map((row) => row.table_name))

  for (const tableName of [
    'chapters',
    'mock_attempts',
    'question_analysis_sections',
    'question_attempts',
    'question_choices',
    'question_hints',
    'questions',
    'schema_migrations',
  ]) {
    if (!tableNames.has(tableName)) {
      throw new Error(`Missing table: ${tableName}. Run npm run db:bootstrap for this database.`)
    }
  }

  const counts = await client.query(`
    select json_build_object(
      'chapters', (select count(*)::int from chapters),
      'questions', (select count(*)::int from questions),
      'choices', (select count(*)::int from question_choices),
      'attempts', (select count(*)::int from question_attempts),
      'migrations', (select count(*)::int from schema_migrations)
    ) as counts
  `)
  const result = counts.rows[0].counts

  if (result.chapters < 1 || result.questions < 1 || result.choices < 1) {
    throw new Error(
      `Database has schema but no usable study content: ${JSON.stringify(result)}. Run npm run db:import.`,
    )
  }

  console.log(JSON.stringify(result, null, 2))
} finally {
  await client.end()
}
