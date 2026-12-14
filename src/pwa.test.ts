import { pwaOptions } from '../pwa.config'

const manifest = pwaOptions.manifest as Record<string, any>
const workbox = pwaOptions.workbox as Record<string, any>

describe('configuração do PWA', () => {
  it('manifest instalável com as cores e o idioma do app', () => {
    expect(manifest).toMatchObject({
      name: 'cine-video',
      short_name: 'cine-video',
      lang: 'pt-BR',
      start_url: '/',
      display: 'standalone',
      theme_color: '#101218',
      background_color: '#101218',
    })
  })

  it('tem ícones 192 e 512 e um ícone maskable', () => {
    const icons: { sizes: string; purpose?: string }[] = manifest.icons
    expect(icons.some((i) => i.sizes === '192x192')).toBe(true)
    expect(icons.some((i) => i.sizes === '512x512')).toBe(true)
    expect(icons.some((i) => i.purpose === 'maskable')).toBe(true)
  })

  it('a API nunca cai no fallback do index.html', () => {
    expect(workbox.navigateFallback).toBe('/index.html')
    expect(workbox.navigateFallbackDenylist.some((r: RegExp) => r.test('/api/discover'))).toBe(true)
  })

  it('imagens do TMDB em cache-first e API em network-first', () => {
    const rules: any[] = workbox.runtimeCaching
    const images = rules.find((r) => r.options.cacheName === 'tmdb-images')
    const api = rules.find((r) => r.options.cacheName === 'api')
    expect(images.handler).toBe('CacheFirst')
    expect(images.urlPattern.test('https://image.tmdb.org/t/p/w342/x.jpg')).toBe(true)
    expect(images.options.expiration).toMatchObject({ maxEntries: 300, maxAgeSeconds: 2592000 })
    expect(api.handler).toBe('NetworkFirst')
    expect(api.urlPattern.test('https://cine.example/api/discover?kind=movie')).toBe(true)
    expect(api.options).toMatchObject({ networkTimeoutSeconds: 5 })
    expect(api.options.expiration).toMatchObject({ maxAgeSeconds: 86400 })
  })
})
