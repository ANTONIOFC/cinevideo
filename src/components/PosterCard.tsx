import { Link } from 'react-router'
import type { TitleSummary } from '../../shared/types'
import { formatRating } from '../lib/format'
import { imageUrl } from '../lib/images'
import { titlePath } from '../lib/paths'
import styles from './PosterCard.module.css'

const PALETTE = ['#2B3A55', '#5A2E33', '#2E4A3F', '#4A3B5C', '#6B4E2A', '#1F4E5F', '#3F3A33', '#55304A']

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
      style={poster ? undefined : { background: PALETTE[title.id % PALETTE.length] }}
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
