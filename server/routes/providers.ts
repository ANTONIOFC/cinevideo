import type { Provider } from '../../shared/types.js'
import { FEATURED_PROVIDER_IDS } from '../featuredProviders.js'
import { ok, type RouteHandler } from '../http.js'
import { toProvider } from '../normalize.js'

export const providers: RouteHandler = async (_query, tmdb) => {
  const [movie, tv] = await Promise.all([
    tmdb('/watch/providers/movie', { watch_region: 'BR' }),
    tmdb('/watch/providers/tv', { watch_region: 'BR' }),
  ])
  const byId = new Map<number, Provider>()
  for (const raw of [...(movie.results ?? []), ...(tv.results ?? [])]) {
    if (!byId.has(raw.provider_id)) byId.set(raw.provider_id, toProvider(raw))
  }
  const body = FEATURED_PROVIDER_IDS.map((id) => byId.get(id)).filter((p): p is Provider => p !== undefined)
  return ok(body)
}
