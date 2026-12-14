import styles from './ErrorState.module.css'

interface Props {
  message?: string
  onRetry: () => void
  compact?: boolean
}

export default function ErrorState({
  message = 'Não foi possível carregar. Verifique a conexão e tente de novo.',
  onRetry,
  compact = false,
}: Props) {
  return (
    <div className={compact ? styles.compact : styles.box} role="alert">
      <p className={styles.text}>{message}</p>
      <button type="button" className={styles.button} onClick={onRetry}>
        Tentar de novo
      </button>
    </div>
  )
}
