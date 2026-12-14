import type { CatalogFilters } from '../lib/catalogParams'

export interface HomeRow {
  key: string
  title: string
  filters: CatalogFilters
}

const f = (over: Partial<CatalogFilters> & Pick<CatalogFilters, 'kind'>): CatalogFilters => ({
  providers: [],
  genre: null,
  country: null,
  ...over,
})

// IDs dos serviços: ver server/featuredProviders.ts
// (Netflix 8, Prime Video 119, Max 1899, Disney+ 337, Globoplay 307)
export const HOME_ROWS: HomeRow[] = [
  { key: 'netflix-tv', title: 'Séries na Netflix', filters: f({ kind: 'tv', providers: [8] }) },
  { key: 'prime-movie', title: 'Filmes no Prime Video', filters: f({ kind: 'movie', providers: [119] }) },
  { key: 'max-movie', title: 'Filmes no Max', filters: f({ kind: 'movie', providers: [1899] }) },
  { key: 'globoplay-tv', title: 'Séries no Globoplay', filters: f({ kind: 'tv', providers: [307] }) },
  { key: 'disney-movie', title: 'Filmes no Disney+', filters: f({ kind: 'movie', providers: [337] }) },
  { key: 'comedy', title: 'Comédias', filters: f({ kind: 'movie', genre: 35 }) },
  { key: 'br-tv', title: 'Séries brasileiras', filters: f({ kind: 'tv', country: 'BR' }) },
]
