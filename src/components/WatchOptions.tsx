import type { Provider, WatchOptions as Watch } from '../../shared/types'
import { imageUrl } from '../lib/images'
import styles from './WatchOptions.module.css'

function Group({ label, providers }: { label: string; providers: Provider[] }) {
  if (providers.length === 0) return null
  return (
    <div className={styles.group}>
      <span className={styles.label}>{label}</span>
      <ul className={styles.list}>
        {providers.map((p) => {
          const logo = imageUrl(p.logoPath, 'w92')
          const content = (
            <>
              {logo && <img src={logo} alt="" className={styles.logo} />}
              <span>{p.name}</span>
            </>
          )
          return (
            <li key={p.id} className={styles.item}>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {content}
                </a>
              ) : (
                content
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function WatchOptions({ watch }: { watch: Watch }) {
  const streaming = watch.subscription.length > 0 || watch.free.length > 0
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Onde assistir no Brasil</h2>
      {!streaming && <p className={styles.gone}>Não está mais disponível em streaming no Brasil</p>}
      <Group label="Na assinatura" providers={watch.subscription} />
      <Group label="Grátis" providers={watch.free} />
      <Group label="Para alugar" providers={watch.rent} />
      <Group label="Para comprar" providers={watch.buy} />
      <p className={styles.credit}>Disponibilidade fornecida por JustWatch.</p>
    </section>
  )
}
