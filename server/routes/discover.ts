import type { MediaKind, Page, TitleSummary } from '../../shared/types.js'
import { BadRequest, ok, type RouteHandler } from '../http.js'
import { toTitleSummary } from '../normalize.js'

export function parseKind(value: string | null): MediaKind {
  if (value === 'movie' || value === 'tv') return value
  throw new BadRequest('kind deve ser movie ou tv')
}

function parseIds(value: string | null): number[] {
  return (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^\d+$/.test(s))
    .map(Number)
}

export const discover: RouteHandler = async (query, tmdb) => {
  const kind = parseKind(query.get('kind'))
  const page = Number(query.get('page') ?? '1')
  if (!Number.isInteger(page) || page < 1 || page > 500) throw new BadRequest('page deve ir de 1 a 500')

  const providers = parseIds(query.get('providers'))
  const genre = parseIds(query.get('genre'))[0]
  const country = query.get('country')

  const raw = await tmdb(`/discover/${kind}`, {
    page,
    watch_region: 'BR',
    with_watch_monetization_types: 'flatrate|free|ads',
    sort_by: 'popularity.desc',
    'vote_count.gte': 20,
    with_watch_providers: providers.length ? providers.join('|') : undefined,
    with_genres: genre !== undefined ? String(genre) : undefined,
    with_origin_country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
  })

  const body: Page<TitleSummary> = {
    page: raw.page ?? page,
    totalPages: raw.total_pages ?? 0,
    results: (raw.results ?? []).map((r: any) => toTitleSummary(r, kind)).filter((t: TitleSummary | null): t is TitleSummary => t !== null),
  }
  return ok(body)
}
