import { Link } from 'react-router'
import type { TitleSummary } from '../../shared/types'
import { formatRating } from '../lib/format'
import { imageUrl } from '../lib/images'
import { titlePath } from '../lib/paths'
import { posterColor } from '../lib/posterColor'
import styles from './PosterCard.module.css'

interface Props {
  title: TitleSummary
  size?: 'row' | 'grid'
}

export default function PosterCard({ title, size = 'row' }: Props) {
  const poster = imageUrl(title.posterPath, 'w342')
  const rating = formatRating(title.rating)
  const meta = [title.year, rating ? `★ ${rating}` : null].filter(Boolean).join('  ')

  return (
    <Link
      to={titlePath(title)}
      className={size === 'grid' ? styles.grid : styles.row}
      aria-label={title.title}
      style={poster ? undefined : { background: posterColor(title.id) }}
    >
      {poster ? (
        <>
          <img className={styles.img} src={poster} alt="" loading="lazy" />
          <span className={styles.caption}>
            <span className={styles.captionTitle}>{title.title}</span>
            {meta && <span className={styles.meta}>{meta}</span>}
          </span>
        </>
      ) : (
        <span className={styles.fallback}>
          <span className={styles.fallbackTitle}>{title.title}</span>
          {meta && <span className={styles.meta}>{meta}</span>}
        </span>
      )}
    </Link>
  )
}
