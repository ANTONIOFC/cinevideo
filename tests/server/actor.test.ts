import { actor } from '../../server/routes/actor.js'
import { BadRequest } from '../../server/http.js'

const q = (s: string) => new URLSearchParams(s)

describe('actor', () => {
  it('id negativo → BadRequest', async () => {
    await expect(actor(q('id=-3'), vi.fn())).rejects.toBeInstanceOf(BadRequest)
  })

  it('junta filmes do discover e séries filtradas, sem repetir e por popularidade', async () => {
    const tmdb = vi.fn(async (path: string) => {
      if (path === '/person/123') return { id: 123, name: 'Atriz', profile_path: '/a.jpg' }
      if (path === '/discover/movie') return { results: [{ id: 1, title: 'Filme', vote_count: 1, vote_average: 5 }] }
      if (path === '/person/123/tv_credits')
        return { cast: [
          { id: 7, name: 'Menos popular', popularity: 1 },
          { id: 8, name: 'Mais popular', popularity: 9 },
          { id: 8, name: 'Mais popular', popularity: 9 },
          { id: 9, name: 'Indisponível', popularity: 5 },
        ] }
      if (path === '/tv/7/watch/providers' || path === '/tv/8/watch/providers') return { results: { BR: { ads: [{}] } } }
      return { results: {} }
    })
    const r = await actor(q('id=123'), tmdb)
    const body = r.body as any
    expect(body).toMatchObject({ id: 123, name: 'Atriz', profilePath: '/a.jpg' })
    expect(body.movies.map((m: any) => m.id)).toEqual([1])
    expect(body.series.map((s: any) => s.id)).toEqual([8, 7])
    const discoverCall = tmdb.mock.calls.find((c) => c[0] === '/discover/movie') as any[]
    expect(discoverCall[1]).toMatchObject({ with_cast: '123', watch_region: 'BR', with_watch_monetization_types: 'flatrate|free|ads' })
    expect(discoverCall[1]).not.toHaveProperty('vote_count.gte')
  })
})
