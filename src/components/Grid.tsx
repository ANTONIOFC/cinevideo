import type { TitleSummary } from '../../shared/types'
import PosterCard from './PosterCard'
import styles from './Grid.module.css'

export default function Grid({ items }: { items: TitleSummary[] }) {
  return (
    <div className={styles.grid}>
      {items.map((t) => (
        <PosterCard key={`${t.kind}-${t.id}`} title={t} size="grid" />
      ))}
    </div>
  )
}
