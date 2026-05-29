import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

describe('deployment npm scripts', () => {
  it('has explicit database bootstrap and deployment check commands', async () => {
    const packageJson = JSON.parse(
      await readFile(path.join(process.cwd(), 'package.json'), 'utf8'),
    ) as { scripts: Record<string, string> }

    expect(packageJson.scripts['db:bootstrap']).toBe('npm run db:migrate && npm run db:import')
    expect(packageJson.scripts['deploy:check']).toBe('node scripts/deploy/check-deployment.mjs')
  })
})
