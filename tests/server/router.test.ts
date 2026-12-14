import { handleApi } from '../../server/router.js'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const env = { TMDB_TOKEN: 'tok' }
const q = (s = '') => new URLSearchParams(s)

describe('handleApi', () => {
  it('rota desconhecida → 404', async () => {
    const r = await handleApi('nada', q(), env, vi.fn() as unknown as typeof fetch)
    expect(r.status).toBe(404)
    expect(r.body).toEqual({ error: 'Rota não encontrada' })
  })

  it('sem token → 500', async () => {
    const r = await handleApi('genres', q('kind=movie'), {}, vi.fn() as unknown as typeof fetch)
    expect(r.status).toBe(500)
    expect(r.body).toEqual({ error: 'TMDB_TOKEN não configurado' })
  })

  it('TMDB respondendo 500 → 502 sem cache', async () => {
    const f = vi.fn(async () => json({}, 500)) as unknown as typeof fetch
    const r = await handleApi('discover', q('kind=movie'), env, f)
    expect(r.status).toBe(502)
    expect(r.body).toEqual({ error: 'Falha ao falar com o TMDB' })
    expect(r.headers['Cache-Control']).toBe('no-store')
  })

  it('falha de rede → 502', async () => {
    const f = vi.fn(async () => { throw new TypeError('fetch failed') }) as unknown as typeof fetch
    const r = await handleApi('discover', q('kind=movie'), env, f)
    expect(r.status).toBe(502)
  })

  it('TMDB 404 → 404', async () => {
    const f = vi.fn(async () => json({}, 404)) as unknown as typeof fetch
    const r = await handleApi('genres', q('kind=movie'), env, f)
    expect(r.status).toBe(404)
  })

  it('parâmetro inválido → 400', async () => {
    const r = await handleApi('discover', q(''), env, vi.fn() as unknown as typeof fetch)
    expect(r.status).toBe(400)
  })

  it('sucesso → cache na borda e JSON', async () => {
    const f = vi.fn(async () => json({ genres: [{ id: 35, name: 'Comédia' }] })) as unknown as typeof fetch
    const r = await handleApi('genres', q('kind=movie'), env, f)
    expect(r.status).toBe(200)
    expect(r.body).toEqual([{ id: 35, name: 'Comédia' }])
    expect(r.headers['Cache-Control']).toBe('public, s-maxage=3600, stale-while-revalidate=86400')
    expect(r.headers['Content-Type']).toBe('application/json; charset=utf-8')
  })
})
