import pg from 'pg'

const { Client } = pg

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
    truncate table
      question_attempts,
      question_analysis_sections,
      question_hints,
      question_choices,
      questions,
      chapters
    restart identity cascade
  `)
  console.log('Cleared local study data and content tables.')
} finally {
  await client.end()
}
