import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { TitleSummary } from '../../shared/types'
import { useSearch } from '../api/hooks'
import ErrorState from '../components/ErrorState'
import Grid from '../components/Grid'
import InfiniteSentinel from '../components/InfiniteSentinel'
import { initials } from '../lib/format'
import { imageUrl } from '../lib/images'
import { useDebouncedValue } from '../lib/useDebouncedValue'
import styles from './Search.module.css'

export default function Search() {
  const [sp, setSp] = useSearchParams()
  const urlQ = sp.get('q') ?? ''
  const [text, setText] = useState(urlQ)
  const debounced = useDebouncedValue(text, 350)

  // A URL manda: se mudou por fora (ex.: busca do topo), o campo acompanha.
  useEffect(() => setText(urlQ), [urlQ])
  // Depois de 350 ms sem digitar, o texto vai para a URL (sem encher o histórico).
  useEffect(() => {
    if (debounced !== urlQ) setSp(debounced ? { q: debounced } : {}, { replace: true })
  }, [debounced])

  const term = urlQ.trim()
  const enabled = term.length >= 2
  const search = useSearch(term)

  const people = search.data?.pages[0]?.people.slice(0, 8) ?? []
  const titles = useMemo(() => {
    const seen = new Set<string>()
    const out: TitleSummary[] = []
    for (const page of search.data?.pages ?? []) {
      for (const t of page.titles) {
        const key = `${t.kind}-${t.id}`
        if (!seen.has(key)) {
          seen.add(key)
          out.push(t)
        }
      }
    }
    return out
  }, [search.data])

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Buscar</h1>
      <form role="search" className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="search-input" className={styles.label}>
          Buscar por título ou ator
        </label>
        <input
          id="search-input"
          type="search"
          className={styles.input}
          placeholder="Título, ator ou gênero"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
      </form>

      {!enabled ? (
        <p className={styles.hint}>Digite pelo menos 2 letras.</p>
      ) : search.isError && !search.data ? (
        <ErrorState onRetry={() => search.refetch()} />
      ) : search.isPending ? (
        <p role="status" className={styles.hint}>
          Buscando…
        </p>
      ) : people.length === 0 && titles.length === 0 && !search.hasNextPage ? (
        <p className={styles.hint}>Nada encontrado nos streamings do Brasil para “{term}”.</p>
      ) : (
        <>
          {people.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Pessoas</h2>
              <ul className={styles.people}>
                {people.map((p) => {
                  const photo = imageUrl(p.profilePath, 'w185')
                  return (
                    <li key={p.id}>
                      <Link to={`/ator/${p.id}`} className={styles.person}>
                        {photo ? (
                          <img src={photo} alt="" loading="lazy" className={styles.photo} />
                        ) : (
                          <span className={styles.initials} aria-hidden="true">
                            {initials(p.name)}
                          </span>
                        )}
                        <span className={styles.name}>{p.name}</span>
                        {p.knownFor.length > 0 && <span className={styles.known}>{p.knownFor.join(', ')}</span>}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {titles.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Títulos</h2>
              <Grid items={titles} />
            </section>
          )}
          {titles.length === 0 && search.hasNextPage && (
            <p role="status" className={styles.hint}>
              Buscando…
            </p>
          )}
          {search.isFetchNextPageError && <ErrorState compact onRetry={() => search.fetchNextPage()} />}
          <InfiniteSentinel
            onVisible={() => search.fetchNextPage()}
            disabled={!search.hasNextPage || search.isFetchingNextPage || search.isFetchNextPageError}
          />
        </>
      )}
    </div>
  )
}
