import { BadRequest, NotFound, type RouteHandler } from './http.js'
import { createTmdb, TmdbError } from './tmdb.js'
import { discover } from './routes/discover.js'
import { genres } from './routes/genres.js'
import { providers } from './routes/providers.js'
import { trending } from './routes/trending.js'
import { search } from './routes/search.js'
import { title } from './routes/title.js'
import { actor } from './routes/actor.js'

// Só estas rotas existem: a API nunca vira um repassador aberto do token.
const ROUTES: Record<string, RouteHandler> = { discover, genres, providers, trending, search, title, actor }

export function registerRoute(name: string, handler: RouteHandler) {
  ROUTES[name] = handler
}

export interface ApiResponse {
  status: number
  body: unknown
  headers: Record<string, string>
}

const JSON_TYPE = 'application/json; charset=utf-8'
const CACHE_OK = 'public, s-maxage=3600, stale-while-revalidate=86400'

function fail(status: number, error: string): ApiResponse {
  return { status, body: { error }, headers: { 'Content-Type': JSON_TYPE, 'Cache-Control': 'no-store' } }
}

export async function handleApi(
  route: string,
  query: URLSearchParams,
  env: { TMDB_TOKEN?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<ApiResponse> {
  const handler = Object.hasOwn(ROUTES, route) ? ROUTES[route] : undefined
  if (!handler) return fail(404, 'Rota não encontrada')
  if (!env.TMDB_TOKEN) return fail(500, 'TMDB_TOKEN não configurado')

  try {
    const result = await handler(query, createTmdb(env.TMDB_TOKEN, fetchImpl))
    return { status: result.status, body: result.body, headers: { 'Content-Type': JSON_TYPE, 'Cache-Control': CACHE_OK } }
  } catch (err) {
    if (err instanceof BadRequest) return fail(400, err.message)
    if (err instanceof NotFound) return fail(404, err.message)
    if (err instanceof TmdbError && err.status === 404) return fail(404, 'Não encontrado')
    // Sem este log, o terminal não diz por que a API respondeu 502 (token recusado, rede, timeout…).
    console.error(`[api] /${route} falhou:`, err)
    return fail(502, 'Falha ao falar com o TMDB')
  }
}
