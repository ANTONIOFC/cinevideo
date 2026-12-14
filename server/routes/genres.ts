import type { Genre } from '../../shared/types.js'
import { ok, type RouteHandler } from '../http.js'
import { parseKind } from './discover.js'

export const genres: RouteHandler = async (query, tmdb) => {
  const kind = parseKind(query.get('kind'))
  const raw = await tmdb(`/genre/${kind}/list`)
  const body: Genre[] = (raw.genres ?? []).map((g: any) => ({ id: g.id, name: g.name }))
  return ok(body)
}
