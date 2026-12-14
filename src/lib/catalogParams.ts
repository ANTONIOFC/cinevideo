import type { MediaKind } from '../../shared/types'

export interface CatalogFilters {
  kind: MediaKind
  providers: number[]
  genre: number | null
  country: string | null
}

const toIds = (value: string | null): number[] =>
  (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^\d+$/.test(s))
    .map(Number)

export function parseCatalogFilters(kind: MediaKind, sp: URLSearchParams): CatalogFilters {
  const country = sp.get('pais')
  return {
    kind,
    providers: toIds(sp.get('servicos')),
    genre: toIds(sp.get('genero'))[0] ?? null,
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
  }
}

/** Vírgula literal (montada à mão): URLSearchParams trocaria por %2C. */
export function toCatalogSearch(f: CatalogFilters): string {
  const parts: string[] = []
  if (f.providers.length) parts.push(`servicos=${f.providers.join(',')}`)
  if (f.genre !== null) parts.push(`genero=${f.genre}`)
  if (f.country) parts.push(`pais=${f.country}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export function catalogPath(f: CatalogFilters): string {
  return `${f.kind === 'movie' ? '/filmes' : '/series'}${toCatalogSearch(f)}`
}
