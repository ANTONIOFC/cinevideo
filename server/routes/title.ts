import type { CastMember, TitleDetail, TitleSummary } from '../../shared/types.js'
import { filterAvailable } from '../availability.js'
import { BadRequest, ok, type RouteHandler } from '../http.js'
import { toTitleSummary, toWatchOptions } from '../normalize.js'
import { withProviderLinks } from '../providerLinks.js'
import { parseKind } from './discover.js'

export function pickTrailer(videos: any[]): string | null {
  const trailers = videos.filter((v) => v.site === 'YouTube' && v.type === 'Trailer')
  const best =
    trailers.find((v) => v.iso_639_1 === 'pt') ?? trailers.find((v) => v.iso_639_1 === 'en') ?? trailers[0]
  return best?.key ?? null
}

export const title: RouteHandler = async (query, tmdb) => {
  const kind = parseKind(query.get('kind'))
  const idText = query.get('id') ?? ''
  if (!/^\d+$/.test(idText) || Number(idText) < 1) throw new BadRequest('id inválido')
  const id = Number(idText)

  const raw = await tmdb(`/${kind}/${id}`, {
    append_to_response: 'credits,videos,recommendations,watch/providers',
    include_video_language: 'pt,en,null',
  })
  const summary = toTitleSummary(raw, kind)!

  let overview = summary.overview
  if (!overview) {
    const en = await tmdb(`/${kind}/${id}`, { language: 'en-US' })
    overview = en?.overview ?? ''
  }

  const cast: CastMember[] = (raw.credits?.cast ?? []).slice(0, 10).map((c: any) => ({
    id: c.id,
    name: c.name,
    character: c.character ?? '',
    profilePath: c.profile_path ?? null,
  }))

  const similarRaw: TitleSummary[] = (raw.recommendations?.results ?? [])
    .slice(0, 12)
    .map((r: any) => toTitleSummary(r, r.media_type === 'movie' || r.media_type === 'tv' ? r.media_type : kind))
    .filter((t: TitleSummary | null): t is TitleSummary => t !== null)

  const body: TitleDetail = {
    ...summary,
    overview,
    genres: (raw.genres ?? []).map((g: any) => ({ id: g.id, name: g.name })),
    runtimeMinutes: kind === 'movie' ? (raw.runtime || null) : null,
    seasons: kind === 'tv' ? (raw.number_of_seasons ?? null) : null,
    watch: withProviderLinks(toWatchOptions(raw['watch/providers']?.results?.BR), summary.title),
    trailerKey: pickTrailer(raw.videos?.results ?? []),
    cast,
    similar: await filterAvailable(similarRaw, tmdb),
  }
  return ok(body)
}
