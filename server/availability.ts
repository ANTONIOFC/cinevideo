import type { TitleSummary } from '../shared/types.js'
import { TmdbError, type TmdbFetch } from './tmdb.js'

/** Regra geral: no Brasil, ao menos uma oferta de assinatura, grátis ou com anúncios. */
export function isAvailableInBR(providersResponse: any): boolean {
  const br = providersResponse?.results?.BR
  if (!br) return false
  return ['flatrate', 'free', 'ads'].some((k) => Array.isArray(br[k]) && br[k].length > 0)
}

/**
 * Mantém só os disponíveis, na ordem original. 404 do TMDB = sem dados = descartado.
 * Qualquer outra falha (429, 5xx, rede) propaga: a rota vira 502 sem cache,
 * em vez de guardar por horas uma lista encolhida.
 */
export async function filterAvailable(items: TitleSummary[], tmdb: TmdbFetch): Promise<TitleSummary[]> {
  const checks = await Promise.allSettled(items.map((it) => tmdb(`/${it.kind}/${it.id}/watch/providers`)))
  const hardFailure = checks.find(
    (c): c is PromiseRejectedResult => c.status === 'rejected' && !(c.reason instanceof TmdbError && c.reason.status === 404),
  )
  if (hardFailure) throw hardFailure.reason
  return items.filter((_, i) => {
    const c = checks[i]
    return c.status === 'fulfilled' && isAvailableInBR(c.value)
  })
}
