import { getDiscover, search, ApiRequestError } from './client'
import { nextPageParam } from './hooks'

function mockFetch(body: unknown, status = 200) {
  const f = vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', f)
  return f
}

afterEach(() => vi.unstubAllGlobals())

describe('client', () => {
  it('getDiscover monta a query na ordem esperada', async () => {
    const f = mockFetch({ page: 2, totalPages: 3, results: [] })
    await getDiscover({ kind: 'tv', providers: [8], genre: 35, country: null, page: 2 })
    expect(f.mock.calls[0][0]).toBe('/api/discover?kind=tv&page=2&providers=8&genre=35')
  })

  it('erro da API vira ApiRequestError com status e mensagem', async () => {
    mockFetch({ error: 'x' }, 404)
    await expect(search('abc', 1)).rejects.toMatchObject({ name: 'ApiRequestError', status: 404, message: 'x' })
    await expect(search('abc', 1)).rejects.toBeInstanceOf(ApiRequestError)
  })

  it('search codifica o &', async () => {
    const f = mockFetch({ query: '', page: 1, totalPages: 0, titles: [], people: [] })
    await search('ação & cia', 1)
    const url = String(f.mock.calls[0][0])
    expect(url).toContain('q=a%C3%A7%C3%A3o+%26+cia')
  })
})

describe('nextPageParam', () => {
  it('última página → undefined', () => expect(nextPageParam({ page: 3, totalPages: 3 })).toBeUndefined())
  it('limite de 500 do TMDB → undefined', () => expect(nextPageParam({ page: 500, totalPages: 900 })).toBeUndefined())
  it('há mais → próxima', () => expect(nextPageParam({ page: 1, totalPages: 3 })).toBe(2))
})
