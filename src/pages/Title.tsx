import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import type { MediaKind } from '../../shared/types'
import { ApiRequestError } from '../api/client'
import { useTitle } from '../api/hooks'
import CastRow from '../components/CastRow'
import ErrorState from '../components/ErrorState'
import Row from '../components/Row'
import Trailer from '../components/Trailer'
import WatchOptions from '../components/WatchOptions'
import { formatRating, formatRuntime } from '../lib/format'
import { imageUrl } from '../lib/images'
import { posterColor } from '../lib/posterColor'
import styles from './Title.module.css'

function NotFoundMessage() {
  return (
    <div className={styles.message}>
      <h1>Título não encontrado</h1>
      <p>
        <Link to="/">Voltar ao início</Link>
      </p>
    </div>
  )
}

export default function Title({ kind }: { kind: MediaKind }) {
  const { id: idParam = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const valid = /^\d+$/.test(idParam) && Number(idParam) > 0
  const q = useTitle(kind, valid ? Number(idParam) : 0)
  const data = q.data

  useEffect(() => {
    if (data) document.title = `${data.title} — cine-video`
    return () => {
      document.title = 'cine-video'
    }
  }, [data])

  if (!valid) return <NotFoundMessage />
  if (q.error instanceof ApiRequestError && (q.error.status === 404 || q.error.status === 400)) return <NotFoundMessage />
  if (q.error) return <ErrorState onRetry={() => q.refetch()} />
  if (!data) return <p role="status" className={styles.message}>Carregando…</p>

  const poster = imageUrl(data.posterPath, 'w342')
  const backdrop = imageUrl(data.backdropPath, 'w1280')
  const rating = formatRating(data.rating)
  const size =
    kind === 'tv' && data.seasons ? `${data.seasons} ${data.seasons === 1 ? 'temporada' : 'temporadas'}` : formatRuntime(data.runtimeMinutes)
  const meta = [
    rating ? `★ ${rating}` : null,
    data.year,
    size,
    data.genres.length ? data.genres.map((g) => g.name).join(', ') : null,
  ].filter(Boolean)

  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  return (
    <article>
      <div className={styles.backdrop} style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
        <button type="button" className={styles.back} onClick={goBack}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Voltar
        </button>
        <div className={styles.fade} />
      </div>

      <div className={styles.top}>
        {poster ? (
          <img src={poster} alt="" className={styles.poster} />
        ) : (
          <div className={styles.poster} style={{ background: posterColor(data.id) }} aria-hidden="true" />
        )}
        <div className={styles.info}>
          <h1 className={styles.title}>{data.title}</h1>
          {meta.length > 0 && <p className={styles.meta}>{meta.join('   ')}</p>}
          {data.overview && <p className={styles.overview}>{data.overview}</p>}
        </div>
      </div>

      <div className={styles.columns}>
        <div className={styles.col}>
          <WatchOptions watch={data.watch} />
        </div>
        {data.trailerKey && (
          <div className={styles.col}>
            <Trailer youtubeKey={data.trailerKey} />
          </div>
        )}
      </div>

      <CastRow cast={data.cast} />

      {data.similar.length > 0 && (
        <Row title="Parecidos nos streamings" items={data.similar} loading={false} error={null} onRetry={() => q.refetch()} />
      )}
    </article>
  )
}
