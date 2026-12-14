import type { PersonSummary, SearchResult, TitleSummary } from '../../shared/types.js'
import { filterAvailable } from '../availability.js'
import { BadRequest, ok, type RouteHandler } from '../http.js'
import { toTitleSummary } from '../normalize.js'

export const search: RouteHandler = async (query, tmdb) => {
  const q = (query.get('q') ?? '').trim()
  const page = Number(query.get('page') ?? '1')
  if (!Number.isInteger(page) || page < 1 || page > 500) throw new BadRequest('page deve ir de 1 a 500')

  if (q.length < 2) {
    const empty: SearchResult = { query: q, page: 1, totalPages: 0, titles: [], people: [] }
    return ok(empty)
  }

  const raw = await tmdb('/search/multi', { query: q, page, include_adult: 'false' })
  const results: any[] = raw.results ?? []

  const titles = results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .map((r) => toTitleSummary(r))
    .filter((t): t is TitleSummary => t !== null)

  const people: PersonSummary[] = results
    .filter((r) => r.media_type === 'person' && r.known_for_department === 'Acting')
    .map((r) => ({
      id: r.id,
      name: r.name,
      profilePath: r.profile_path ?? null,
      knownFor: (r.known_for ?? []).slice(0, 3).map((k: any) => k.title ?? k.name).filter(Boolean),
    }))

  const body: SearchResult = {
    query: q,
    page: raw.page ?? page,
    totalPages: raw.total_pages ?? 0,
    titles: await filterAvailable(titles, tmdb),
    people,
  }
  return ok(body)
}
