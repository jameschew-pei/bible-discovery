import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e', fullyParallel: true, reporter: 'list',
  workers: process.env.CI ? 2 : 4,
  use: { baseURL: 'http://127.0.0.1:4173/bible-discovery/', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://127.0.0.1:4173/bible-discovery/', reuseExistingServer: !process.env.CI },
});
