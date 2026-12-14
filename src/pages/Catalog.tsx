import type { MediaKind } from '../../shared/types'

export default function Catalog({ kind }: { kind: MediaKind }) {
  return <h1 style={{ padding: '0 4%' }}>{kind === 'movie' ? 'Filmes' : 'Séries'}</h1>
}
