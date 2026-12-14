import { useState } from 'react'
import styles from './Trailer.module.css'

/** O player do YouTube só é carregado depois do clique, para a página ficar leve. */
export default function Trailer({ youtubeKey }: { youtubeKey: string }) {
  const [playing, setPlaying] = useState(false)
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Trailer</h2>
      <div className={styles.frame}>
        {playing ? (
          <iframe
            title="Trailer"
            className={styles.iframe}
            src={`https://www.youtube-nocookie.com/embed/${youtubeKey}?autoplay=1`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className={styles.cover}
            style={{ backgroundImage: `url(https://i.ytimg.com/vi/${youtubeKey}/hqdefault.jpg)` }}
            onClick={() => setPlaying(true)}
          >
            <span className={styles.play}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </span>
            <span className={styles.hidden}>Assistir trailer</span>
          </button>
        )}
      </div>
    </section>
  )
}
