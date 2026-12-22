const path = require('node:path');
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: '*.spec.cjs',
  outputDir: path.join(__dirname, 'test-results'),
  timeout: 45_000,
  globalTimeout: 180_000,
  expect: { timeout: 8_000 },
  workers: 2,
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: path.join(__dirname, 'playwright-report'), open: 'never' }]],
  use: {
    browserName: 'chromium',
    baseURL: 'http://127.0.0.1:8765',
    viewport: { width: 1440, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'python -m http.server 8765 --bind 127.0.0.1 --directory dist',
    cwd: path.resolve(__dirname, '../..'),
    url: 'http://127.0.0.1:8765',
    reuseExistingServer: false,
    timeout: 20_000
  }
});
