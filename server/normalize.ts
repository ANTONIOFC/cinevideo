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

export function toWatchOptions(raw: any): WatchOptions {
  const free: Provider[] = []
  for (const p of [...(raw?.free ?? []), ...(raw?.ads ?? [])]) {
    if (!free.some((x) => x.id === p.provider_id)) free.push(toProvider(p))
  }
  return {
    subscription: (raw?.flatrate ?? []).map(toProvider),
    free,
    rent: (raw?.rent ?? []).map(toProvider),
    buy: (raw?.buy ?? []).map(toProvider),
    tmdbLink: raw?.link ?? null,
  }
}
