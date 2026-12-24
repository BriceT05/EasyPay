import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

// Compatibilité (NFR-11) : Firefox, moteur de Safari, Edge et Chrome installés. Hors de la CI.
// Avant le premier lancement : « pnpm exec playwright install firefox webkit », puis « pnpm build ».
export default defineConfig({
  ...base,
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'edge', use: { ...devices['Desktop Chrome'], channel: 'msedge' } },
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
});
