import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      {/* Troque o selo de texto pelo logo oficial: themoviedb.org/about/logos-attribution */}
      <span className={styles.badge} role="img" aria-label="TMDB">
        TMDB
      </span>
      <p className={styles.text}>
        Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
      </p>
      <p className={styles.text}>Disponibilidade nos serviços fornecida por JustWatch.</p>
    </footer>
  )
}
