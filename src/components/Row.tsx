import { Link } from 'react-router'
import type { TitleSummary } from '../../shared/types'
import ErrorState from './ErrorState'
import PosterCard from './PosterCard'
import styles from './Row.module.css'

interface Props {
  title: string
  seeAllHref?: string
  items: TitleSummary[]
  loading: boolean
  error: unknown
  onRetry: () => void
}

export default function Row({ title, seeAllHref, items, loading, error, onRetry }: Props) {
  if (!loading && !error && items.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {seeAllHref && <Link to={seeAllHref}>Ver tudo</Link>}
      </div>
      {error ? (
        <ErrorState compact onRetry={onRetry} />
      ) : (
        <div className={styles.strip}>
          {loading
            ? Array.from({ length: 6 }, (_, i) => <div key={i} className={styles.skeleton} aria-hidden="true" />)
            : items.map((t) => <PosterCard key={`${t.kind}-${t.id}`} title={t} />)}
        </div>
      )}
    </section>
  )
}
