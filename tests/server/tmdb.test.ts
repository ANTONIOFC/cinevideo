import { createTmdb, TmdbError } from '../../server/tmdb.js'

const okFetch = () =>
  vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(JSON.stringify({ ok: true }), { status: 200 }))

describe('createTmdb', () => {
  it('manda token, language=pt-BR e omite parâmetros indefinidos', async () => {
    const f = okFetch()
    const tmdb = createTmdb('tok', f as unknown as typeof fetch)
    await tmdb('/discover/movie', { page: 2, genre: undefined })
    const url = String(f.mock.calls[0][0])
    expect(url).toContain('https://api.themoviedb.org/3/discover/movie?')
    expect(url).toContain('language=pt-BR')
    expect(url).toContain('page=2')
    expect(url).not.toContain('genre')
    expect((f.mock.calls[0][1]!.headers as Record<string, string>).Authorization).toBe('Bearer tok')
  })

  it('respeita um language explícito', async () => {
    const f = okFetch()
    await createTmdb('tok', f as unknown as typeof fetch)('/movie/1', { language: 'en-US' })
    expect(String(f.mock.calls[0][0])).toContain('language=en-US')
    expect(String(f.mock.calls[0][0])).not.toContain('pt-BR')
  })

  it('lança TmdbError com o status quando a resposta não é ok', async () => {
    const f = vi.fn(async () => new Response('{}', { status: 401 }))
    const tmdb = createTmdb('tok', f as unknown as typeof fetch)
    await expect(tmdb('/x')).rejects.toMatchObject({ name: 'TmdbError', status: 401 })
    await expect(tmdb('/x')).rejects.toBeInstanceOf(TmdbError)
  })
})
