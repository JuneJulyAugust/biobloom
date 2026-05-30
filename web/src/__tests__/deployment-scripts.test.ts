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
    expect(packageJson.scripts['dev:db:light']).toContain('biobloom_dev')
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
    expect(packageJson.scripts['db:bootstrap:light']).toContain('biobloom_dev')
    expect(packageJson.scripts['db:bootstrap:full']).toContain('biobloom_dev_full')
    expect(packageJson.scripts['deploy:check']).toBe('node scripts/deploy/check-deployment.mjs')
  })

  it('documents Supabase pooler SSL compatibility for node-postgres', async () => {
    const deploymentRunbook = await readFile(
      path.join(process.cwd(), 'DEPLOYMENT.md'),
      'utf8',
    )
    const readme = await readFile(path.join(process.cwd(), 'README.md'), 'utf8')

    expect(deploymentRunbook).toContain('sslmode=require')
    expect(deploymentRunbook).toContain('uselibpqcompat=true')
    expect(deploymentRunbook).toContain("DEV_DATABASE_URL='postgresql://")
    expect(deploymentRunbook).toContain('DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap')
    expect(deploymentRunbook).toContain('DATABASE_URL="$PROD_DATABASE_URL" \\')
    expect(deploymentRunbook).toContain('Continue with GitHub')
    expect(deploymentRunbook).toContain('Preview environment variables')
    expect(deploymentRunbook).toContain('the runtime key is always `DATABASE_URL`')
    expect(deploymentRunbook).toContain('target preview on branch undefined')
    expect(deploymentRunbook).toContain('Branch-specific Preview variables override')
    expect(readme).toContain('sslmode=require&uselibpqcompat=true')
    expect(readme).toContain('DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap')
    expect(readme).toContain('BIOBLOOM_IMPORT_PROFILE=full')
  })

  it('keeps deployment runbook phases in dev then production order', async () => {
    const deploymentRunbook = await readFile(
      path.join(process.cwd(), 'DEPLOYMENT.md'),
      'utf8',
    )

    const devBranchIndex = deploymentRunbook.indexOf('## 2. Create Dev Branch')
    const devDatabaseIndex = deploymentRunbook.indexOf('## 3. Bootstrap Dev Database')
    const vercelProjectIndex = deploymentRunbook.indexOf('## 4. Create One Vercel Project')
    const previewIndex = deploymentRunbook.indexOf('## 5. Configure Preview Dev')
    const prodDatabaseIndex = deploymentRunbook.indexOf('## 7. Bootstrap Production Database')
    const productionIndex = deploymentRunbook.indexOf('## 8. Configure Production')

    expect(devBranchIndex).toBeGreaterThan(-1)
    expect(devDatabaseIndex).toBeGreaterThan(devBranchIndex)
    expect(vercelProjectIndex).toBeGreaterThan(devDatabaseIndex)
    expect(previewIndex).toBeGreaterThan(vercelProjectIndex)
    expect(prodDatabaseIndex).toBeGreaterThan(previewIndex)
    expect(productionIndex).toBeGreaterThan(prodDatabaseIndex)
    expect(deploymentRunbook).toContain('git branch dev main')
    expect(deploymentRunbook).toContain('git push -u origin dev')
    expect(deploymentRunbook).toContain('Use one Vercel project')
    expect(deploymentRunbook).toContain('Project name | `biobloom`')
    expect(deploymentRunbook).toContain('open release PR to dev')
    expect(deploymentRunbook).toContain('merge dev into main')
    expect(deploymentRunbook).toContain('tag the released main commit')
    expect(deploymentRunbook).toContain('Do not open release PRs directly to `main`')
    expect(deploymentRunbook).not.toContain('Create Production Vercel Project')
  })

  it('pins Vercel to the Next.js framework preset', async () => {
    const vercelConfig = JSON.parse(
      await readFile(path.join(process.cwd(), 'vercel.json'), 'utf8'),
    ) as { framework?: string; outputDirectory?: string }
    const deploymentRunbook = await readFile(
      path.join(process.cwd(), 'DEPLOYMENT.md'),
      'utf8',
    )

    expect(vercelConfig.framework).toBe('nextjs')
    expect(vercelConfig.outputDirectory).not.toBe('public')
    expect(deploymentRunbook).toContain('Framework Preset')
    expect(deploymentRunbook).toContain('Output Directory')
  })
})
