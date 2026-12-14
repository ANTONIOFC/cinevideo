import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { ApiRequestError } from '../api/client'
import { useActor } from '../api/hooks'
import ErrorState from '../components/ErrorState'
import Grid from '../components/Grid'
import { initials } from '../lib/format'
import { imageUrl } from '../lib/images'
import styles from './Actor.module.css'

function NotFoundMessage() {
  return (
    <div className={styles.message}>
      <h1>Pessoa não encontrada</h1>
      <p>
        <Link to="/">Voltar ao início</Link>
      </p>
    </div>
  )
}

export default function Actor() {
  const { id: idParam = '' } = useParams()
  const valid = /^\d+$/.test(idParam) && Number(idParam) > 0
  const q = useActor(valid ? Number(idParam) : 0)
  const data = q.data

  useEffect(() => {
    if (data) document.title = `${data.name} — cine-video`
    return () => {
      document.title = 'cine-video'
    }
  }, [data])

  if (!valid) return <NotFoundMessage />
  if (q.error instanceof ApiRequestError && (q.error.status === 404 || q.error.status === 400)) return <NotFoundMessage />
  if (q.error) return <ErrorState onRetry={() => q.refetch()} />
  if (!data) return <p role="status" className={styles.message}>Carregando…</p>

  const photo = imageUrl(data.profilePath, 'w185')
  const empty = data.movies.length === 0 && data.series.length === 0

  return (
    <article className={styles.page}>
      <header className={styles.header}>
        {photo ? (
          <img src={photo} alt="" className={styles.photo} />
        ) : (
          <span className={styles.initials} aria-hidden="true">
            {initials(data.name)}
          </span>
        )}
        <h1 className={styles.name}>{data.name}</h1>
      </header>

      {empty && <p className={styles.empty}>Nada com este ator nos streamings do Brasil agora</p>}

      {data.movies.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Filmes nos streamings</h2>
          <Grid items={data.movies} />
        </section>
      )}
      {data.series.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Séries nos streamings</h2>
          <Grid items={data.series} />
        </section>
      )}
    </article>
  )
}
