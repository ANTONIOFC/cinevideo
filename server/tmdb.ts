export type TmdbParams = Record<string, string | number | undefined>
export type TmdbFetch = (path: string, params?: TmdbParams) => Promise<any>

const BASE_URL = 'https://api.themoviedb.org/3'

export class TmdbError extends Error {
  status: number
  constructor(status: number, message?: string) {
    super(message ?? `TMDB respondeu ${status}`)
    this.name = 'TmdbError'
    this.status = status
  }
}

export function createTmdb(token: string, fetchImpl: typeof fetch = fetch): TmdbFetch {
  return async (path, params = {}) => {
    const query = new URLSearchParams()
    query.set('language', 'pt-BR')
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue
      query.set(key, String(value))
    }
    const res = await fetchImpl(`${BASE_URL}${path}?${query}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
    if (!res.ok) throw new TmdbError(res.status)
    return res.json()
  }
}
