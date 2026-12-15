export type MediaKind = 'movie' | 'tv'

export interface TitleSummary {
  id: number
  kind: MediaKind
  title: string
  year: string | null
  rating: number | null
  posterPath: string | null
  backdropPath: string | null
  overview: string
}

export interface Page<T> {
  page: number
  totalPages: number
  results: T[]
}

export interface Genre {
  id: number
  name: string
}

export interface Provider {
  id: number
  name: string
  logoPath: string | null
  /** Link de busca do título no serviço, quando conhecido. */
  url?: string
}

export interface WatchOptions {
  subscription: Provider[]
  free: Provider[]
  rent: Provider[]
  buy: Provider[]
  tmdbLink: string | null
}

export interface CastMember {
  id: number
  name: string
  character: string
  profilePath: string | null
}

export interface TitleDetail extends TitleSummary {
  genres: Genre[]
  runtimeMinutes: number | null
  seasons: number | null
  watch: WatchOptions
  trailerKey: string | null
  cast: CastMember[]
  similar: TitleSummary[]
}

export interface PersonSummary {
  id: number
  name: string
  profilePath: string | null
  knownFor: string[]
}

export interface SearchResult {
  query: string
  page: number
  totalPages: number
  titles: TitleSummary[]
  people: PersonSummary[]
}

export interface ActorPage {
  id: number
  name: string
  profilePath: string | null
  movies: TitleSummary[]
  series: TitleSummary[]
}

export interface ApiError {
  error: string
}
