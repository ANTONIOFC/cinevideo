import type { TitleSummary } from '../../shared/types'

export function titlePath(t: Pick<TitleSummary, 'kind' | 'id'>): string {
  return `${t.kind === 'movie' ? '/filme' : '/serie'}/${t.id}`
}
