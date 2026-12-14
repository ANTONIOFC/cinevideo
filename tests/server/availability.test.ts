import { isAvailableInBR, filterAvailable } from '../../server/availability.js'
import { TmdbError } from '../../server/tmdb.js'
import type { TitleSummary } from '../../shared/types.js'

const t = (id: number, kind: 'movie' | 'tv' = 'movie'): TitleSummary => ({
  id, kind, title: `T${id}`, year: null, rating: null, posterPath: null, backdropPath: null, overview: '',
})

describe('isAvailableInBR', () => {
  it('só aluguel não conta', () => {
    expect(isAvailableInBR({ results: { BR: { rent: [{}] } } })).toBe(false)
  })
  it('ads conta', () => {
    expect(isAvailableInBR({ results: { BR: { ads: [{}] } } })).toBe(true)
  })
  it('outro país não conta', () => {
    expect(isAvailableInBR({ results: { US: { flatrate: [{}] } } })).toBe(false)
  })
})

describe('filterAvailable', () => {
  it('mantém só os disponíveis, preserva a ordem e descarta quem o TMDB não conhece (404)', async () => {
    const calls: string[] = []
    const tmdb = async (path: string) => {
      calls.push(path)
      if (path === '/movie/1/watch/providers') return { results: { BR: { flatrate: [{}] } } }
      if (path === '/movie/2/watch/providers') return { results: { BR: { rent: [{}] } } }
      throw new TmdbError(404)
    }
    const out = await filterAvailable([t(1), t(2), t(3)], tmdb)
    expect(out.map((x) => x.id)).toEqual([1])
    expect(calls).toEqual(['/movie/1/watch/providers', '/movie/2/watch/providers', '/movie/3/watch/providers'])
  })

  it('usa o tipo certo no caminho das séries', async () => {
    const tmdb = vi.fn(async () => ({ results: { BR: { free: [{}] } } }))
    await filterAvailable([t(9, 'tv')], tmdb)
    expect(tmdb).toHaveBeenCalledWith('/tv/9/watch/providers')
  })
})

describe('filterAvailable — falhas parciais', () => {
  it('404 do TMDB só descarta o título', async () => {
    const { TmdbError } = await import('../../server/tmdb.js')
    const tmdb = async (path: string) => {
      if (path === '/movie/1/watch/providers') return { results: { BR: { flatrate: [{}] } } }
      throw new TmdbError(404)
    }
    const out = await filterAvailable([t(1), t(2)], tmdb)
    expect(out.map((x) => x.id)).toEqual([1])
  })

  it('falha que não é 404 (429, 5xx, rede) propaga, para não cachear lista encolhida', async () => {
    const { TmdbError } = await import('../../server/tmdb.js')
    const tmdb = async (path: string) => {
      if (path === '/movie/1/watch/providers') return { results: { BR: { flatrate: [{}] } } }
      throw new TmdbError(429)
    }
    await expect(filterAvailable([t(1), t(2)], tmdb)).rejects.toThrow()
  })
})
