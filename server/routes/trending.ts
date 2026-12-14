import type { TitleSummary } from '../../shared/types.js'
import { filterAvailable } from '../availability.js'
import { ok, type RouteHandler } from '../http.js'
import { toTitleSummary } from '../normalize.js'

export const trending: RouteHandler = async (_query, tmdb) => {
  const raw = await tmdb('/trending/all/day')
  const titles = (raw.results ?? [])
    .map((r: any) => toTitleSummary(r))
    .filter((t: TitleSummary | null): t is TitleSummary => t !== null)
  return ok(await filterAvailable(titles, tmdb))
}
