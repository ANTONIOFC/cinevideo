import type { ActorPage, TitleSummary } from '../../shared/types.js'
import { filterAvailable } from '../availability.js'
import { BadRequest, ok, type RouteHandler } from '../http.js'
import { toTitleSummary } from '../normalize.js'

export const actor: RouteHandler = async (query, tmdb) => {
  const idText = query.get('id') ?? ''
  if (!/^\d+$/.test(idText) || Number(idText) < 1) throw new BadRequest('id inválido')
  const id = Number(idText)

  // 404 do TMDB aqui vira 404 da nossa API (o router converte).
  const person = await tmdb(`/person/${id}`)

  const [moviesRaw, credits] = await Promise.all([
    tmdb('/discover/movie', {
      with_cast: String(id),
      watch_region: 'BR',
      with_watch_monetization_types: 'flatrate|free|ads',
      sort_by: 'popularity.desc',
    }),
    tmdb(`/person/${id}/tv_credits`),
  ])

  const movies = (moviesRaw.results ?? [])
    .map((r: any) => toTitleSummary(r, 'movie'))
    .filter((t: TitleSummary | null): t is TitleSummary => t !== null)

  const seen = new Set<number>()
  const tvCandidates = [...(credits.cast ?? [])]
    .filter((r: any) => !seen.has(r.id) && seen.add(r.id))
    .sort((a: any, b: any) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 20)
    .map((r: any) => toTitleSummary(r, 'tv'))
    .filter((t: TitleSummary | null): t is TitleSummary => t !== null)

  const body: ActorPage = {
    id,
    name: person.name ?? '',
    profilePath: person.profile_path ?? null,
    movies,
    series: await filterAvailable(tvCandidates, tmdb),
  }
  return ok(body)
}
