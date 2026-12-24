import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { common } from './src/i18n/fr/common.ts';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // L'enregistrement et les mises à jour sont gérés par src/app/service-worker.ts.
      injectRegister: false,
      registerType: 'prompt',
      manifest: {
        id: '/',
        // Nom de travail (D-12) : une seule entrée, celle des textes de l'interface.
        name: common.appName,
        short_name: common.appName,
        description: 'Vos abonnements, leurs échéances et leur coût, au même endroit.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        // --color-bg du thème clair ; une fois l'application ouverte, src/lib/theme.ts prend le relais.
        background_color: '#f7f8fa',
        theme_color: '#f7f8fa',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      // Les grandes icônes ne servent qu'à l'installation.
      includeManifestIcons: false,
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,webp}', 'favicon.png'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        inlineWorkboxRuntime: true,
        sourcemap: false,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
  },
});
