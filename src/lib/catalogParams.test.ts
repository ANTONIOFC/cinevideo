import { parseCatalogFilters, toCatalogSearch, catalogPath } from './catalogParams'

describe('parseCatalogFilters', () => {
  it('ignora ids inválidos, gênero inválido e país em minúsculas', () => {
    const f = parseCatalogFilters('movie', new URLSearchParams('servicos=8,foo,-1,119&genero=x&pais=br'))
    expect(f).toEqual({ kind: 'movie', providers: [8, 119], genre: null, country: null })
  })

  it('lê gênero e país válidos', () => {
    const f = parseCatalogFilters('tv', new URLSearchParams('genero=35&pais=BR'))
    expect(f).toEqual({ kind: 'tv', providers: [], genre: 35, country: 'BR' })
  })
})

describe('toCatalogSearch', () => {
  it('usa ordem fixa e vírgula literal', () => {
    const f = parseCatalogFilters('movie', new URLSearchParams('genero=35&servicos=8,119'))
    expect(toCatalogSearch(f)).toBe('?servicos=8,119&genero=35')
  })
  it('filtros vazios → string vazia', () => {
    expect(toCatalogSearch({ kind: 'movie', providers: [], genre: null, country: null })).toBe('')
  })
})

describe('catalogPath', () => {
  it('monta caminho e query', () => {
    expect(catalogPath({ kind: 'tv', providers: [], genre: null, country: 'BR' })).toBe('/series?pais=BR')
    expect(catalogPath({ kind: 'movie', providers: [8], genre: null, country: null })).toBe('/filmes?servicos=8')
  })
})
