import type { MediaKind } from '../../shared/types'

export default function Title({ kind }: { kind: MediaKind }) {
  return <h1 style={{ padding: '0 4%' }}>{kind === 'movie' ? 'Filme' : 'Série'}</h1>
}
