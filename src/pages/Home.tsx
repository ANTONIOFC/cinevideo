import { useNavigate } from 'react-router'
import { useDiscoverRow, useProviders, useTrending } from '../api/hooks'
import ChipBar from '../components/ChipBar'
import ErrorState from '../components/ErrorState'
import Hero from '../components/Hero'
import Row from '../components/Row'
import { HOME_ROWS, type HomeRow } from '../home/rows'
import { catalogPath } from '../lib/catalogParams'
import styles from './Home.module.css'

function DiscoverRow({ row }: { row: HomeRow }) {
  const q = useDiscoverRow(row.filters)
  return (
    <Row
      title={row.title}
      seeAllHref={catalogPath(row.filters)}
      items={q.data?.results ?? []}
      loading={q.isPending}
      error={q.error}
      onRetry={() => q.refetch()}
    />
  )
}

export default function Home() {
  const navigate = useNavigate()
  const trending = useTrending()
  const providers = useProviders()
  const featured = trending.data?.[0]

  return (
    <div>
      {trending.error ? (
        <ErrorState onRetry={() => trending.refetch()} />
      ) : featured ? (
        <Hero item={featured} />
      ) : (
        <div className={styles.heroPlaceholder} aria-hidden="true" />
      )}

      {providers.data && providers.data.length > 0 && (
        <section className={styles.services} aria-label="Seus serviços">
          <h2 className={styles.servicesTitle}>Seus serviços</h2>
          <ChipBar
            providers={providers.data}
            selected={[]}
            onToggle={(id) => navigate(catalogPath({ kind: 'movie', providers: [id], genre: null, country: null }))}
          />
        </section>
      )}

      {trending.data && trending.data.length > 1 && (
        <Row
          title="Em alta nos streamings"
          seeAllHref="/filmes"
          items={trending.data.slice(1)}
          loading={false}
          error={null}
          onRetry={() => trending.refetch()}
        />
      )}

      {HOME_ROWS.map((row) => (
        <DiscoverRow key={row.key} row={row} />
      ))}
    </div>
  )
}
