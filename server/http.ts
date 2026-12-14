import type { TmdbFetch } from './tmdb.js'

export interface ApiResult {
  status: number
  body: unknown
}

export type RouteHandler = (query: URLSearchParams, tmdb: TmdbFetch) => Promise<ApiResult>

export class BadRequest extends Error {
  constructor(message = 'Requisição inválida') {
    super(message)
    this.name = 'BadRequest'
  }
}

export class NotFound extends Error {
  constructor(message = 'Não encontrado') {
    super(message)
    this.name = 'NotFound'
  }
}

export function ok(body: unknown): ApiResult {
  return { status: 200, body }
}
