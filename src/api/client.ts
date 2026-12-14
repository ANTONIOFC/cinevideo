import type {
  ActorPage, Genre, MediaKind, Page, Provider, SearchResult, TitleDetail, TitleSummary,
} from '../../shared/types'
import type { CatalogFilters } from '../lib/catalogParams'

export class ApiRequestError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

async function get<T>(route: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value))
  }
  const qs = query.toString()
  const res = await fetch(`/api/${route}${qs ? `?${qs}` : ''}`)
  if (!res.ok) {
    let message = 'Falha ao carregar'
    try {
      message = (await res.json()).error ?? message
    } catch {
      /* corpo sem JSON: mantém a mensagem padrão */
    }
    throw new ApiRequestError(res.status, message)
  }
  return res.json() as Promise<T>
}

export const getDiscover = (f: CatalogFilters & { page: number }) =>
  get<Page<TitleSummary>>('discover', {
    kind: f.kind,
    page: f.page,
    providers: f.providers.length ? f.providers.join(',') : undefined,
    genre: f.genre ?? undefined,
    country: f.country ?? undefined,
  })

export const getGenres = (kind: MediaKind) => get<Genre[]>('genres', { kind })
export const getProviders = () => get<Provider[]>('providers')
export const getTrending = () => get<TitleSummary[]>('trending')
export const search = (q: string, page: number) => get<SearchResult>('search', { q, page })
export const getTitle = (kind: MediaKind, id: number) => get<TitleDetail>('title', { kind, id })
export const getActor = (id: number) => get<ActorPage>('actor', { id })
