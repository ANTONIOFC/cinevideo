import { toTitleSummary, toWatchOptions } from '../../server/normalize.js'

describe('toTitleSummary', () => {
  it('normaliza um filme', () => {
    const raw = {
      id: 1, title: 'A', release_date: '2024-05-01', vote_average: 8.123, vote_count: 50,
      poster_path: '/p.jpg', backdrop_path: null, overview: 'x',
    }
    expect(toTitleSummary(raw, 'movie')).toEqual({
      id: 1, kind: 'movie', title: 'A', year: '2024', rating: 8.1,
      posterPath: '/p.jpg', backdropPath: null, overview: 'x',
    })
  })

  it('usa media_type, name e deixa o ano nulo quando a data é vazia', () => {
    const t = toTitleSummary({ id: 2, media_type: 'tv', name: 'S', first_air_date: '', vote_count: 3, vote_average: 7 })
    expect(t).toMatchObject({ kind: 'tv', title: 'S', year: null })
  })

  it('nota nula quando não há votos e sinopse vazia quando ausente', () => {
    const t = toTitleSummary({ id: 3, title: 'B', vote_count: 0, vote_average: 0 }, 'movie')
    expect(t?.rating).toBeNull()
    expect(t?.overview).toBe('')
  })

  it('devolve null para pessoas', () => {
    expect(toTitleSummary({ id: 4, media_type: 'person', name: 'P' })).toBeNull()
  })
})

describe('toWatchOptions', () => {
  it('agrupa ofertas e junta free com ads sem repetir', () => {
    const w = toWatchOptions({
      flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/n.png' }],
      free: [{ provider_id: 1 }],
      ads: [{ provider_id: 1 }, { provider_id: 2 }],
      link: 'https://tmdb/x',
    })
    expect(w.subscription).toEqual([{ id: 8, name: 'Netflix', logoPath: '/n.png' }])
    expect(w.free.map((p) => p.id)).toEqual([1, 2])
    expect(w.rent).toEqual([])
    expect(w.buy).toEqual([])
    expect(w.tmdbLink).toBe('https://tmdb/x')
  })

  it('devolve tudo vazio quando não há dados', () => {
    expect(toWatchOptions(undefined)).toEqual({ subscription: [], free: [], rent: [], buy: [], tmdbLink: null })
  })

  it('esconde a variante "with Ads" quando o serviço base também está na lista', () => {
    const w = toWatchOptions({
      flatrate: [
        { provider_id: 8, provider_name: 'Netflix', logo_path: null },
        { provider_id: 1796, provider_name: 'Netflix Standard with Ads', logo_path: null },
      ],
    })
    expect(w.subscription.map((p) => p.id)).toEqual([8])
  })

  it('mantém a variante "with Ads" quando é a única oferta daquele serviço', () => {
    const w = toWatchOptions({ flatrate: [{ provider_id: 1796, provider_name: 'Netflix Standard with Ads', logo_path: null }] })
    expect(w.subscription.map((p) => p.id)).toEqual([1796])
  })
})
