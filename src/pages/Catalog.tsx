import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { MediaKind, TitleSummary } from '../../shared/types'
import { useDiscoverInfinite, useGenres, useProviders } from '../api/hooks'
import ChipBar from '../components/ChipBar'
import ErrorState from '../components/ErrorState'
import Grid from '../components/Grid'
import InfiniteSentinel from '../components/InfiniteSentinel'
import { catalogPath, parseCatalogFilters, type CatalogFilters } from '../lib/catalogParams'
import styles from './Catalog.module.css'

export default function Catalog({ kind }: { kind: MediaKind }) {
  const [sp] = useSearchParams()
  const navigate = useNavigate()
  const filters = useMemo(() => parseCatalogFilters(kind, sp), [kind, sp])

  const providers = useProviders()
  const genres = useGenres(kind)
  const list = useDiscoverInfinite(filters)

  const items = useMemo(() => {
    const seen = new Set<number>()
    const out: TitleSummary[] = []
    for (const page of list.data?.pages ?? []) {
      for (const t of page.results) {
        if (!seen.has(t.id)) {
          seen.add(t.id)
          out.push(t)
        }
      }
    }
    return out
  }, [list.data])

  // Os filtros vivem só na URL: mudar um filtro é navegar para outro endereço.
  const apply = (next: CatalogFilters) => navigate(catalogPath(next), { replace: true })
  const toggleProvider = (id: number) =>
    apply({
      ...filters,
      providers: filters.providers.includes(id) ? filters.providers.filter((p) => p !== id) : [...filters.providers, id],
    })

  const baseFilters: CatalogFilters = { kind, providers: [], genre: null, country: null }
  const firstLoadFailed = list.isError && !list.data
  const empty = list.isSuccess && items.length === 0

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{kind === 'movie' ? 'Filmes' : 'Séries'}</h1>

      <div className={styles.filters}>
        <ChipBar providers={providers.data ?? []} selected={filters.providers} onToggle={toggleProvider} />
        <div className={styles.row}>
          <label htmlFor="genre" className={styles.label}>
            Gênero
          </label>
          <select
            id="genre"
            className={styles.select}
            value={filters.genre ?? ''}
            onChange={(e) => apply({ ...filters, genre: e.target.value ? Number(e.target.value) : null })}
          >
            <option value="">Todos</option>
            {(genres.data ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          {filters.country && (
            <button type="button" className={styles.tag} onClick={() => apply({ ...filters, country: null })}>
              Produções brasileiras ✕
            </button>
          )}
        </div>
      </div>

      {firstLoadFailed ? (
        <ErrorState onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <p role="status" className={styles.status}>
          Carregando…
        </p>
      ) : empty ? (
        <div className={styles.empty}>
          <p>Nada encontrado com esses filtros</p>
          <button type="button" className={styles.clear} onClick={() => apply(baseFilters)}>
            Limpar filtros
          </button>
        </div>
      ) : (
        <>
          <Grid items={items} />
          {list.isFetchNextPageError && <ErrorState compact onRetry={() => list.fetchNextPage()} />}
          {list.isFetchingNextPage && (
            <p role="status" className={styles.status}>
              Carregando mais…
            </p>
          )}
          <InfiniteSentinel
            onVisible={() => list.fetchNextPage()}
            disabled={!list.hasNextPage || list.isFetchingNextPage || list.isFetchNextPageError}
          />
        </>
      )}
    </div>
  )
}
