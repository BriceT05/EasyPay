import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4173';
// PLAYWRIGHT_CHANNEL=chrome utilise le Chrome installé au lieu du navigateur de Playwright.
const channel = process.env.PLAYWRIGHT_CHANNEL;

// Les tests portent sur l'application construite : lancer « pnpm build » avant.
export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    serviceWorkers: 'block',
    ...(channel && { channel }),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'pnpm preview --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});
