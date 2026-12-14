import { search } from '../../server/routes/search.js'

const q = (s: string) => new URLSearchParams(s)

describe('search', () => {
  it('termo curto não chama o TMDB', async () => {
    const tmdb = vi.fn()
    const r = await search(q('q=%20a%20'), tmdb)
    expect(tmdb).not.toHaveBeenCalled()
    expect(r.body).toEqual({ query: 'a', page: 1, totalPages: 0, titles: [], people: [] })
  })

  it('repassa o termo com acentos e & ao TMDB', async () => {
    const tmdb = vi.fn(async () => ({ page: 1, total_pages: 0, results: [] }))
    await search(q('q=' + encodeURIComponent('ação & aventura')), tmdb)
    expect(tmdb).toHaveBeenCalledWith('/search/multi', expect.objectContaining({ query: 'ação & aventura', include_adult: 'false' }))
  })

  it('separa títulos disponíveis e atores', async () => {
    const tmdb = vi.fn(async (path: string) => {
      if (path === '/search/multi')
        return {
          page: 1, total_pages: 3,
          results: [
            { id: 1, media_type: 'movie', title: 'Disponível' },
            { id: 2, media_type: 'tv', name: 'Indisponível' },
            { id: 3, media_type: 'person', name: 'Atriz', known_for_department: 'Acting', profile_path: '/a.jpg',
              known_for: [{ title: 'F1' }, { name: 'S1' }, { title: 'F2' }, { title: 'F3' }] },
            { id: 4, media_type: 'person', name: 'Diretor', known_for_department: 'Directing' },
          ],
        }
      if (path === '/movie/1/watch/providers') return { results: { BR: { flatrate: [{}] } } }
      return { results: {} }
    })
    const r = await search(q('q=fernanda'), tmdb)
    expect(r.body).toMatchObject({
      query: 'fernanda', page: 1, totalPages: 3,
      titles: [{ id: 1, title: 'Disponível' }],
      people: [{ id: 3, name: 'Atriz', profilePath: '/a.jpg', knownFor: ['F1', 'S1', 'F2'] }],
    })
  })
})
