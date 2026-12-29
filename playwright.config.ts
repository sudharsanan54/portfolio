import { defineConfig, devices } from '@playwright/test';

const site = process.env['SITE_URL'];

// Tests run against the built files, served with the real headers.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  use: { baseURL: site ?? 'http://localhost:8787' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 700 } } },
  ],
  ...(site
    ? {}
    : {
        webServer: { command: 'npm run serve', url: 'http://localhost:8787', reuseExistingServer: !process.env['CI'] },
      }),
});
