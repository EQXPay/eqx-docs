import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 45_000,
  use: { baseURL: 'http://localhost:3016' },
  projects: [{ name: 'Chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: { command: 'pnpm dev', url: 'http://localhost:3016', reuseExistingServer: true, timeout: 120_000 },
});
