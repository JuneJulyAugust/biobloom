import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import pg from 'pg'

const { Client } = pg
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(scriptDirectory, '../..')
const migrationsDirectory = path.join(webRoot, 'db/migrations')

function databaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required, for example postgres://localhost/biobloom_dev')
  }

  return process.env.DATABASE_URL
}

const client = new Client({ connectionString: databaseUrl() })
await client.connect()

try {
  await client.query(`
    create table if not exists schema_migrations (
      version text primary key,
      applied_at timestamptz not null default now()
    )
  `)

  const files = (await readdir(migrationsDirectory))
    .filter((file) => /^\d+_.+\.sql$/.test(file))
    .sort()

  for (const file of files) {
    const alreadyApplied = await client.query(
      'select 1 from schema_migrations where version = $1',
      [file],
    )
    if (alreadyApplied.rowCount) {
      console.log(`Skipping ${file}`)
      continue
    }

    await client.query('begin')
    await client.query(await readFile(path.join(migrationsDirectory, file), 'utf8'))
    await client.query('insert into schema_migrations (version) values ($1)', [file])
    await client.query('commit')
    console.log(`Applied ${file}`)
  }
} catch (error) {
  await client.query('rollback').catch(() => {})
  throw error
} finally {
  await client.end()
}
