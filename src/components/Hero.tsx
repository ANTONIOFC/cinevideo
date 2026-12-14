import { Link } from 'react-router'
import type { TitleSummary } from '../../shared/types'
import { useTitle } from '../api/hooks'
import { formatRating, formatRuntime, joinProviders } from '../lib/format'
import { imageUrl } from '../lib/images'
import { titlePath } from '../lib/paths'
import styles from './Hero.module.css'

/** Corta no limite de uma palavra e acrescenta "…". */
function shorten(text: string, max = 220): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 0) || max).trimEnd()}…`
}

export default function Hero({ item }: { item: TitleSummary }) {
  const { data } = useTitle(item.kind, item.id)
  const backdrop = imageUrl(item.backdropPath, 'w1280')
  const rating = formatRating(item.rating)
  const meta = [
    rating ? `★ ${rating}` : null,
    item.year,
    formatRuntime(data?.runtimeMinutes ?? null),
    data?.genres.length ? data.genres.map((g) => g.name).join(', ') : null,
  ].filter(Boolean)
  const services = data ? [...data.watch.subscription, ...data.watch.free].map((p) => p.name) : []

  return (
    <section className={styles.hero} style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
      <div className={styles.shade} />
      <div className={styles.content}>
        <p className={styles.kicker}>Em alta hoje no Brasil</p>
        <h1 className={styles.title}>{item.title}</h1>
        {meta.length > 0 && <p className={styles.meta}>{meta.join('   ')}</p>}
        {item.overview && <p className={styles.overview}>{shorten(item.overview)}</p>}
        <div className={styles.actions}>
          <Link to={titlePath(item)} className={styles.button}>
            Ver detalhes
          </Link>
          {services.length > 0 && <span className={styles.where}>Disponível {joinProviders(services)}</span>}
        </div>
      </div>
    </section>
  )
}
