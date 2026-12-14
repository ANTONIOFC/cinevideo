import type { MediaKind, Provider, TitleSummary, WatchOptions } from '../shared/types.js'

export function toTitleSummary(raw: any, kind?: MediaKind): TitleSummary | null {
  const resolved = kind ?? raw?.media_type
  if (resolved !== 'movie' && resolved !== 'tv') return null
  const date: string = raw.release_date ?? raw.first_air_date ?? ''
  const votes: number = raw.vote_count ?? 0
  return {
    id: raw.id,
    kind: resolved,
    title: raw.title ?? raw.name ?? '',
    year: date.length >= 4 ? date.slice(0, 4) : null,
    rating: votes > 0 && typeof raw.vote_average === 'number' ? Math.round(raw.vote_average * 10) / 10 : null,
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    overview: raw.overview ?? '',
  }
}

export function toProvider(raw: any): Provider {
  return { id: raw.provider_id, name: raw.provider_name ?? '', logoPath: raw.logo_path ?? null }
}

/** O TMDB lista "Netflix Standard with Ads" como serviço à parte: some se "Netflix" já está na lista. */
function dropAdVariants(list: Provider[]): Provider[] {
  return list.filter(
    (p) =>
      !(
        /\bwith ads\b/i.test(p.name) &&
        list.some((o) => o !== p && p.name.toLowerCase().startsWith(o.name.toLowerCase()))
      ),
  )
}

export function toWatchOptions(raw: any): WatchOptions {
  const free: Provider[] = []
  for (const p of [...(raw?.free ?? []), ...(raw?.ads ?? [])]) {
    if (!free.some((x) => x.id === p.provider_id)) free.push(toProvider(p))
  }
  return {
    subscription: dropAdVariants((raw?.flatrate ?? []).map(toProvider)),
    free: dropAdVariants(free),
    rent: dropAdVariants((raw?.rent ?? []).map(toProvider)),
    buy: dropAdVariants((raw?.buy ?? []).map(toProvider)),
    tmdbLink: raw?.link ?? null,
  }
}
