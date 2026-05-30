import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

describe('deployment npm scripts', () => {
  it('has explicit database bootstrap and deployment check commands', async () => {
    const packageJson = JSON.parse(
      await readFile(path.join(process.cwd(), 'package.json'), 'utf8'),
    ) as { scripts: Record<string, string> }

    expect(packageJson.scripts['dev']).toBe('next dev -H 0.0.0.0')
    expect(packageJson.scripts['dev:db']).toBe(
      'DATABASE_URL=${DATABASE_URL:-postgres://localhost/biobloom_dev} BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_ENABLE_ADMIN_RESET=true next dev -H 0.0.0.0',
    )
    expect(packageJson.scripts['dev:db:light']).toContain('biobloom_dev_light')
    expect(packageJson.scripts['dev:db:full']).toContain('biobloom_dev_full')
    expect(packageJson.scripts['dev:db:light']).toContain('BIOBLOOM_ENABLE_ADMIN_RESET=true')
    expect(packageJson.scripts['dev:db:full']).toContain('BIOBLOOM_ENABLE_ADMIN_RESET=true')
    expect(packageJson.scripts['start']).toBe('next start -H 0.0.0.0')
    expect(packageJson.scripts['db:bootstrap']).toBe('npm run db:migrate && npm run db:import')
    expect(packageJson.scripts['db:import:light']).toBe(
      'BIOBLOOM_IMPORT_PROFILE=light node scripts/db/import-markdown-study-content.mjs',
    )
    expect(packageJson.scripts['db:import:full']).toBe(
      'BIOBLOOM_IMPORT_PROFILE=full node scripts/db/import-markdown-study-content.mjs',
    )
    expect(packageJson.scripts['db:bootstrap:light']).toContain('biobloom_dev_light')
    expect(packageJson.scripts['db:bootstrap:full']).toContain('biobloom_dev_full')
    expect(packageJson.scripts['deploy:check']).toBe('node scripts/deploy/check-deployment.mjs')
  })
})
