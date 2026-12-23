import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  workers: 2,
  use: { baseURL, browserName: 'chromium' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } }
  ],
  webServer: { command: 'node server.js', port: 4174, env: { PORT: '4174' } }
});
