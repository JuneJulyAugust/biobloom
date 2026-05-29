import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const databaseUrl = process.env.DATABASE_URL ?? 'postgres://localhost/biobloom_dev'
const webRoot = fileURLToPath(new URL('../..', import.meta.url))

export function migrateDatabase() {
  runNpmScript('db:migrate')
}

export function resetDatabase() {
  clearDatabase()
  importContent()
}

export function clearDatabase() {
  runNpmScript('db:clear')
}

export function importContent(script = 'db:import') {
  runNpmScript(script)
}

export function runNpmScript(script) {
  execFileSync('npm', ['run', script], {
    cwd: webRoot,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
    },
    stdio: 'pipe',
  })
}

export async function latestAttemptSummary(questionId) {
  const output = queryText(`
    select
      json_build_object(
        'attempts', count(*) over (),
        'isCorrect', is_correct,
        'selectedChoiceIds', selected_choice_ids
      )
    from question_attempts
    where student_id = 'student-demo' and question_id = '${sqlString(questionId)}'
    order by submitted_at desc, id desc
    limit 1;
  `)
  const trimmedOutput = output.trim()

  if (!trimmedOutput) {
    return {
      attempts: 0,
      isCorrect: false,
      selectedChoiceIds: [],
    }
  }

  return JSON.parse(trimmedOutput)
}

export function tableCounts() {
  const output = queryText(`
    select json_build_object(
      'chapters', (select count(*)::int from chapters),
      'questions', (select count(*)::int from questions),
      'attempts', (select count(*)::int from question_attempts)
    );
  `)

  return JSON.parse(output.trim())
}

export function queryText(sql) {
  return execFileSync('psql', [databaseUrl, '-tA', '-c', sql], {
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
    },
    encoding: 'utf8',
  })
}

export function sqlString(value) {
  return value.replaceAll("'", "''")
}
