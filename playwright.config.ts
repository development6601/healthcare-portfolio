import { defineConfig, devices } from '@playwright/test'

// Responsive projects from docs/frontend/foundation/08-responsive-design.md section 8.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'mobile-small', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 740 } } },
    { name: 'mobile', use: { ...devices['iPhone 15'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'], viewport: { width: 820, height: 1180 } } },
    { name: 'laptop', use: { viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
