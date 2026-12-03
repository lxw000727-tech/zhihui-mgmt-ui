import { defineConfig } from '@playwright/test'

/**
 * 前端冒烟：默认连本地 8081（vite dev，接口指向 48083 临时实例）。
 * 如需其它实例：SMOKE_BASE_URL=http://localhost pnpm test:smoke
 */
export default defineConfig({
  testDir: './tests/smoke',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.SMOKE_BASE_URL || 'http://localhost:8081',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts/,
      use: { storageState: 'tests/.auth/admin.json' }
    }
  ]
})
