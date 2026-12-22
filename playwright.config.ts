import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Windows có sẵn Edge nên không phải tải thêm trình duyệt.
    // Hệ điều hành khác: chạy `npx playwright install chromium` trước.
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
