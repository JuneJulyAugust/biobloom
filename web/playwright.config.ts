import { defineConfig, devices } from '@playwright/test'

const databaseUrl = process.env.DATABASE_URL ?? 'postgres://localhost/biobloom_dev'
const port = process.env.PLAYWRIGHT_PORT ?? '3100'
const bulkResetEnabled = process.env.BIOBLOOM_ENABLE_ADMIN_RESET ?? 'true'

export default defineConfig({
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  reporter: [['list']],
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `DATABASE_URL=${databaseUrl} npm run db:bootstrap && DATABASE_URL=${databaseUrl} BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_ENABLE_ADMIN_RESET=${bulkResetEnabled} npm run start -- -p ${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    url: `http://127.0.0.1:${port}`,
  },
  workers: 1,
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
