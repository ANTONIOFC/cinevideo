import type { Provider } from '../../shared/types'
import styles from './ChipBar.module.css'

interface Props {
  providers: Provider[]
  selected: number[]
  onToggle: (id: number) => void
}

export default function ChipBar({ providers, selected, onToggle }: Props) {
  return (
    <div className={styles.bar}>
      {providers.map((p) => {
        const active = selected.includes(p.id)
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            className={active ? styles.active : styles.chip}
            onClick={() => onToggle(p.id)}
          >
            {p.name}
          </button>
        )
      })}
    </div>
  )
}
