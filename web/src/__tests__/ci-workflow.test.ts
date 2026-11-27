import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

describe('web continuous integration configuration', () => {
  it('defines a coverage script and dependency for Vitest', async () => {
    const packageJson = JSON.parse(
      await readFile(path.join(process.cwd(), 'package.json'), 'utf8'),
    ) as { devDependencies: Record<string, string>; scripts: Record<string, string> }
    const vitestConfig = await readFile(path.join(process.cwd(), 'vitest.config.ts'), 'utf8')

    expect(packageJson.scripts['test:coverage']).toBe('vitest run --coverage')
    expect(packageJson.devDependencies['@vitest/coverage-v8']).toBeDefined()
    expect(vitestConfig).toContain("provider: 'v8'")
    expect(vitestConfig).toContain("'lcov'")
    expect(vitestConfig).toContain("'json-summary'")
    expect(vitestConfig).toContain('thresholds')
    expect(vitestConfig).toContain('branches: 91')
    expect(vitestConfig).toContain('functions: 95')
    expect(vitestConfig).toContain('lines: 97')
    expect(vitestConfig).toContain('statements: 96')
  })

  it('adds a GitHub Actions workflow for web checks and browser tests', async () => {
    const workflow = await readFile(
      path.join(process.cwd(), '..', '.github/workflows/web.yml'),
      'utf8',
    )

    expect(workflow).toContain('name: Web App CI')
    expect(workflow).toContain('npm run lint')
    expect(workflow).toContain('npm run test:coverage')
    expect(workflow).toContain('BIOBLOOM_SITE_PASSWORD=local-test npm run build')
    expect(workflow).toContain('postgres:16')
    expect(workflow).toContain('runs-on: ubuntu-24.04')
    expect(workflow).toContain('npm run e2e')
    expect(workflow).toContain('coverage-report')
    expect(workflow).toContain('playwright-report')
  })

  it('adds GitHub CodeQL code-quality scanning for the web app', async () => {
    const workflow = await readFile(
      path.join(process.cwd(), '..', '.github/workflows/web-codeql.yml'),
      'utf8',
    )
    const config = await readFile(
      path.join(process.cwd(), '..', '.github/codeql/web-codeql-config.yml'),
      'utf8',
    )

    expect(workflow).toContain('name: Web CodeQL Quality')
    expect(workflow).toContain('actions/checkout@v5')
    expect(workflow).toContain('github/codeql-action/init@v4')
    expect(workflow).toContain('github/codeql-action/analyze@v4')
    expect(workflow).toContain('languages: javascript-typescript')
    expect(workflow).toContain('build-mode: none')
    expect(workflow).toContain('security-events: write')
    expect(workflow).toContain('upload: false')
    expect(config).toContain('uses: security-and-quality')
    expect(config).toContain('- web')
    expect(config).toContain('web/coverage')
  })

  it('prepares PostgreSQL before Playwright starts polling the app server', async () => {
    const playwrightConfig = await readFile(path.join(process.cwd(), 'playwright.config.ts'), 'utf8')

    expect(playwrightConfig).toContain('npm run db:bootstrap &&')
    expect(playwrightConfig).toContain('npm run start -- -p ${port}')
  })

  it('gives the full Markdown import regression test enough CI time', async () => {
    const markdownLoaderTest = await readFile(
      path.join(process.cwd(), 'src/__tests__/markdown-loader.test.ts'),
      'utf8',
    )

    expect(markdownLoaderTest).toContain(
      'can discover and load authored questions from all Campbell chapters for full testing',
    )
    expect(markdownLoaderTest).toContain('20_000')
  })

  it('shows the web workflow badge in the root README', async () => {
    const readme = await readFile(path.join(process.cwd(), '..', 'README.md'), 'utf8')

    expect(readme).toContain('[![Web App CI](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web.yml/badge.svg)]')
    expect(readme).toContain('https://github.com/JuneJulyAugust/biobloom/actions/workflows/web.yml')
    expect(readme).toContain('[![Web Coverage Gate](https://img.shields.io/badge/web%20branch%20coverage-91%25%2B-brightgreen)]')
    expect(readme).toContain('[![Web CodeQL Quality](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web-codeql.yml/badge.svg)]')
  })
})
