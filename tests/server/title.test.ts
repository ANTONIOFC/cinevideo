import { title, pickTrailer } from '../../server/routes/title.js'
import { BadRequest } from '../../server/http.js'

const q = (s: string) => new URLSearchParams(s)

function fakeTmdb(main: any, availableIds: number[] = [], english?: any) {
  return vi.fn(async (path: string, params?: any) => {
    if (params?.language === 'en-US') return english
    const m = path.match(/^\/(movie|tv)\/(\d+)\/watch\/providers$/)
    if (m) return availableIds.includes(Number(m[2])) ? { results: { BR: { flatrate: [{}] } } } : { results: {} }
    return main
  })
}

const baseMovie = {
  id: 10, title: 'Filme', release_date: '2024-01-01', vote_count: 5, vote_average: 8, overview: 'Sinopse',
  genres: [{ id: 18, name: 'Drama' }], runtime: 137,
  credits: { cast: Array.from({ length: 15 }, (_, i) => ({ id: i, name: `A${i}`, character: `P${i}`, profile_path: null })) },
  videos: { results: [] },
  recommendations: { results: [{ id: 20, title: 'Ok' }, { id: 21, title: 'Fora' }] },
  'watch/providers': { results: { BR: { flatrate: [{ provider_id: 8, provider_name: 'Max', logo_path: '/m.png' }], link: 'https://tmdb/l' } } },
}

describe('title', () => {
  it('id não numérico → BadRequest', async () => {
    await expect(title(q('kind=movie&id=abc'), vi.fn())).rejects.toBeInstanceOf(BadRequest)
  })

  it('monta o detalhe de um filme', async () => {
    const tmdb = fakeTmdb(baseMovie, [20])
    const r = await title(q('kind=movie&id=10'), tmdb)
    const body = r.body as any
    expect(tmdb).toHaveBeenCalledWith('/movie/10', {
      append_to_response: 'credits,videos,recommendations,watch/providers',
      include_video_language: 'pt,en,null',
    })
    expect(body).toMatchObject({ id: 10, kind: 'movie', runtimeMinutes: 137, seasons: null, genres: [{ id: 18, name: 'Drama' }] })
    expect(body.cast).toHaveLength(10)
    expect(body.similar.map((s: any) => s.id)).toEqual([20])
    expect(body.watch.subscription[0].name).toBe('Max')
    expect(body.watch.tmdbLink).toBe('https://tmdb/l')
  })

  it('série traz o número de temporadas', async () => {
    const tv = { ...baseMovie, id: 11, title: undefined, name: 'Série', runtime: undefined, number_of_seasons: 3, recommendations: { results: [] } }
    const r = await title(q('kind=tv&id=11'), fakeTmdb(tv))
    expect(r.body).toMatchObject({ kind: 'tv', seasons: 3, runtimeMinutes: null })
  })

  it('sinopse vazia busca a versão em inglês', async () => {
    const tmdb = fakeTmdb({ ...baseMovie, overview: '' }, [], { overview: 'English plot' })
    const r = await title(q('kind=movie&id=10'), tmdb)
    expect((r.body as any).overview).toBe('English plot')
    expect(tmdb).toHaveBeenCalledWith('/movie/10', { language: 'en-US' })
  })
})

describe('pickTrailer', () => {
  it('prefere trailer em português', () => {
    expect(pickTrailer([
      { site: 'YouTube', type: 'Teaser', iso_639_1: 'pt', key: 't' },
      { site: 'YouTube', type: 'Trailer', iso_639_1: 'en', key: 'e' },
      { site: 'YouTube', type: 'Trailer', iso_639_1: 'pt', key: 'p' },
    ])).toBe('p')
  })
  it('cai para inglês e depois para qualquer um', () => {
    expect(pickTrailer([
      { site: 'YouTube', type: 'Trailer', iso_639_1: 'fr', key: 'f' },
      { site: 'YouTube', type: 'Trailer', iso_639_1: 'en', key: 'e' },
    ])).toBe('e')
    expect(pickTrailer([{ site: 'YouTube', type: 'Trailer', iso_639_1: 'fr', key: 'f' }])).toBe('f')
  })
  it('sem trailer do YouTube → null', () => {
    expect(pickTrailer([])).toBeNull()
    expect(pickTrailer([{ site: 'Vimeo', type: 'Trailer', iso_639_1: 'pt', key: 'v' }])).toBeNull()
  })
})
