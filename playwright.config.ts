import { defineConfig } from '@playwright/test';

// Runs against the production build: `npm run build` first, then `npx playwright test`.
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  workers: 4,
  reporter: [['list'], ['json', { outputFile: 'migration/test-results.json' }]],
  use: { baseURL: 'http://localhost:4480' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4480/', reuseExistingServer: true, timeout: 60_000 },
});
