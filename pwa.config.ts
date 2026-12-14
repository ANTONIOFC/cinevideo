import type { VitePWAOptions } from 'vite-plugin-pwa'

export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: 'autoUpdate',
  includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
  manifest: {
    name: 'cine-video',
    short_name: 'cine-video',
    description: 'O que está nos streamings do Brasil agora',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    theme_color: '#101218',
    background_color: '#101218',
    icons: [
      { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    navigateFallback: '/index.html',
    // A API nunca devolve o index.html, senão o app leria HTML como se fosse JSON.
    navigateFallbackDenylist: [/^\/api\//],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/image\.tmdb\.org\//,
        handler: 'CacheFirst',
        options: {
          cacheName: 'tmdb-images',
          expiration: { maxEntries: 300, maxAgeSeconds: 2592000 },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      {
        urlPattern: /\/api\//,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'api',
          networkTimeoutSeconds: 5,
          expiration: { maxEntries: 100, maxAgeSeconds: 86400 },
        },
      },
    ],
  },
}
