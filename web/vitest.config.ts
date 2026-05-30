import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    coverage: {
      exclude: [
        '.next/**',
        'coverage/**',
        'e2e/**',
        'next-env.d.ts',
        'src/lib/study/attempt-policy.ts',
        'src/lib/study/generated-question-fixtures.ts',
        'src/lib/study/types.ts',
        'src/test/**',
      ],
      include: ['src/**/*.{ts,tsx}'],
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      thresholds: {
        branches: 99.01,
        functions: 99.01,
        lines: 99.01,
        statements: 99.01,
      },
    },
    environment: 'jsdom',
    exclude: ['e2e/**', 'node_modules/**'],
    setupFiles: ['./src/test/setup.ts'],
  },
})
