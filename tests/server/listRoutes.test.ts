import { discover } from '../../server/routes/discover.js'
import { providers } from '../../server/routes/providers.js'
import { trending } from '../../server/routes/trending.js'
import { BadRequest } from '../../server/http.js'

const q = (s: string) => new URLSearchParams(s)

describe('discover', () => {
  it('monta os parâmetros do TMDB e normaliza o resultado', async () => {
    const tmdb = vi.fn(async () => ({
      page: 2, total_pages: 9,
      results: [{ id: 5, name: 'Série', first_air_date: '2023-01-01', vote_count: 10, vote_average: 7.04 }],
    }))
    const r = await discover(q('kind=tv&page=2&providers=8,abc,119&genre=35&country=BR'), tmdb)
    expect(tmdb).toHaveBeenCalledWith('/discover/tv', {
      page: 2,
      watch_region: 'BR',
      with_watch_monetization_types: 'flatrate|free|ads',
      sort_by: 'popularity.desc',
      'vote_count.gte': 20,
      with_watch_providers: '8|119',
      with_genres: '35',
      with_origin_country: 'BR',
    })
    expect(r.body).toEqual({
      page: 2, totalPages: 9,
      results: [{ id: 5, kind: 'tv', title: 'Série', year: '2023', rating: 7, posterPath: null, backdropPath: null, overview: '' }],
    })
  })

  it('sem kind → 400', async () => {
    await expect(discover(q(''), vi.fn())).rejects.toBeInstanceOf(BadRequest)
  })

  it('page=501 → 400', async () => {
    await expect(discover(q('kind=movie&page=501'), vi.fn())).rejects.toBeInstanceOf(BadRequest)
  })
})

describe('providers', () => {
  it('devolve só os serviços em destaque, na ordem da lista', async () => {
    const tmdb = vi.fn(async (path: string) => ({
      results:
        path === '/watch/providers/movie'
          ? [{ provider_id: 9999, provider_name: 'Outro', logo_path: '/o.png' }, { provider_id: 119, provider_name: 'Prime Video', logo_path: '/p.png' }]
          : [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/n.png' }, { provider_id: 119, provider_name: 'Prime Video', logo_path: '/p.png' }],
    }))
    const r = await providers(q(''), tmdb)
    expect((r.body as { id: number }[]).map((p) => p.id)).toEqual([8, 119])
    expect(tmdb).toHaveBeenCalledWith('/watch/providers/movie', { watch_region: 'BR' })
    expect(tmdb).toHaveBeenCalledWith('/watch/providers/tv', { watch_region: 'BR' })
  })
})

describe('trending', () => {
  it('descarta pessoas e indisponíveis', async () => {
    const tmdb = vi.fn(async (path: string) => {
      if (path === '/trending/all/day')
        return { results: [
          { id: 1, media_type: 'movie', title: 'Disponível' },
          { id: 2, media_type: 'person', name: 'Alguém' },
          { id: 3, media_type: 'tv', name: 'Sem oferta' },
        ] }
      if (path === '/movie/1/watch/providers') return { results: { BR: { flatrate: [{}] } } }
      return { results: { BR: { rent: [{}] } } }
    })
    const r = await trending(q(''), tmdb)
    expect((r.body as { id: number }[]).map((t) => t.id)).toEqual([1])
  })
})
