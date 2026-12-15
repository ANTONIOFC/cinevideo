import type { WatchOptions } from '../shared/types.js'

// O TMDB não informa o link do título dentro de cada serviço. Para os serviços em
// destaque (ver featuredProviders.ts) montamos um link de BUSCA com o nome do título.
// Não leva à página exata, mas cai a um clique dela.
const SEARCH_TEMPLATES: Record<number, string> = {
  8: 'https://www.netflix.com/search?q={q}', // Netflix
  119: 'https://www.primevideo.com/search?phrase={q}', // Prime Video
  1899: 'https://play.max.com/search?q={q}', // Max
  337: 'https://www.disneyplus.com/search?q={q}', // Disney+
  307: 'https://globoplay.globo.com/busca/?q={q}', // Globoplay
  350: 'https://tv.apple.com/br/search?term={q}', // Apple TV+
  531: 'https://www.paramountplus.com/br/search/?q={q}', // Paramount+
}

export function providerLink(providerId: number, title: string): string | null {
  const template = SEARCH_TEMPLATES[providerId]
  if (!template || !title.trim()) return null
  return template.replace('{q}', encodeURIComponent(title.trim()))
}

/** Preenche `url` em cada serviço que tem template; os demais ficam como estão. */
export function withProviderLinks(watch: WatchOptions, title: string): WatchOptions {
  const add = (list: WatchOptions['subscription']) =>
    list.map((p) => {
      const url = providerLink(p.id, title)
      return url ? { ...p, url } : p
    })
  return {
    ...watch,
    subscription: add(watch.subscription),
    free: add(watch.free),
    rent: add(watch.rent),
    buy: add(watch.buy),
  }
}
