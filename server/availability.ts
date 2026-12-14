import type { TitleSummary } from '../shared/types.js'
import type { TmdbFetch } from './tmdb.js'

/** Regra geral: no Brasil, ao menos uma oferta de assinatura, grátis ou com anúncios. */
export function isAvailableInBR(providersResponse: any): boolean {
  const br = providersResponse?.results?.BR
  if (!br) return false
  return ['flatrate', 'free', 'ads'].some((k) => Array.isArray(br[k]) && br[k].length > 0)
}

/** Mantém só os disponíveis, na ordem original. Quem falhar na consulta é descartado. */
export async function filterAvailable(items: TitleSummary[], tmdb: TmdbFetch): Promise<TitleSummary[]> {
  const checks = await Promise.allSettled(items.map((it) => tmdb(`/${it.kind}/${it.id}/watch/providers`)))
  return items.filter((_, i) => {
    const c = checks[i]
    return c.status === 'fulfilled' && isAvailableInBR(c.value)
  })
}
