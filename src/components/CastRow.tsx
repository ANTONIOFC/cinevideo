import { Link } from 'react-router'
import type { CastMember } from '../../shared/types'
import { initials } from '../lib/format'
import { imageUrl } from '../lib/images'
import styles from './CastRow.module.css'

export default function CastRow({ cast }: { cast: CastMember[] }) {
  if (cast.length === 0) return null
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Elenco</h2>
      <div className={styles.strip}>
        {cast.map((p) => {
          const photo = imageUrl(p.profilePath, 'w185')
          return (
            <Link key={p.id} to={`/ator/${p.id}`} className={styles.person}>
              {photo ? (
                <img src={photo} alt="" loading="lazy" className={styles.photo} />
              ) : (
                <span className={styles.initials} aria-hidden="true">
                  {initials(p.name)}
                </span>
              )}
              <span className={styles.name}>{p.name}</span>
              {p.character && <span className={styles.role}>{p.character}</span>}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
