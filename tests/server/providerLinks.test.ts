import { providerLink, withProviderLinks } from '../../server/providerLinks.js'

describe('providerLink', () => {
  it('monta o link de busca codificando acentos e símbolos', () => {
    expect(providerLink(8, 'Ainda Estou Aqui')).toBe('https://www.netflix.com/search?q=Ainda%20Estou%20Aqui')
    expect(providerLink(8, 'Rock & Roll')).toBe('https://www.netflix.com/search?q=Rock%20%26%20Roll')
    expect(providerLink(8, 'Cangaço')).toContain('Canga%C3%A7o')
  })

  it('devolve null para serviço desconhecido ou título vazio', () => {
    expect(providerLink(99999, 'Qualquer')).toBeNull()
    expect(providerLink(8, '   ')).toBeNull()
  })
})

describe('withProviderLinks', () => {
  it('preenche url só nos serviços conhecidos e preserva o resto', () => {
    const w = withProviderLinks(
      {
        subscription: [{ id: 8, name: 'Netflix', logoPath: null }],
        free: [],
        rent: [{ id: 99999, name: 'Outro', logoPath: null }],
        buy: [],
        tmdbLink: 'https://tmdb/l',
      },
      'Filme',
    )
    expect(w.subscription[0].url).toBe('https://www.netflix.com/search?q=Filme')
    expect(w.rent[0]).toEqual({ id: 99999, name: 'Outro', logoPath: null })
    expect(w.tmdbLink).toBe('https://tmdb/l')
  })
})
