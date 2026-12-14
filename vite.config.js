import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // Installable, offline-capable PWA. Precaches the built app so it works
    // without a network after the first visit.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg'],
      manifest: {
        name: 'Textpad',
        short_name: 'Textpad',
        description: 'A fast, client-side suite of text, dev and productivity tools.',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'favicon.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: {
    outDir: 'build',
  },
  // Dev-only proxy mirroring the Netlify rewrite in public/_redirects, so the
  // Indian-holidays ICS can be fetched same-origin at /api/in-holidays locally.
  server: {
    proxy: {
      '/api/in-holidays': {
        target: 'https://calendar.google.com',
        changeOrigin: true,
        rewrite: () =>
          '/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics',
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    globals: true,
  },
});
