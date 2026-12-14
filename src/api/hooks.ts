import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import type { MediaKind } from '../../shared/types'
import type { CatalogFilters } from '../lib/catalogParams'
import {
  ApiRequestError, getActor, getDiscover, getGenres, getProviders, getTitle, getTrending, search,
} from './client'

const STALE = 10 * 60 * 1000

/** Não vale repetir erro 4xx (o pedido está errado); erros de rede/5xx tentam 1 vez. */
const retry = (failureCount: number, error: unknown) =>
  !(error instanceof ApiRequestError && error.status >= 400 && error.status < 500) && failureCount < 1

/** O TMDB só entrega até a página 500. */
export function nextPageParam(last: { page: number; totalPages: number }): number | undefined {
  return last.page >= Math.min(last.totalPages, 500) ? undefined : last.page + 1
}

export const useDiscoverInfinite = (f: CatalogFilters) =>
  useInfiniteQuery({
    queryKey: ['discover', f],
    queryFn: ({ pageParam }) => getDiscover({ ...f, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
    staleTime: STALE,
    retry,
  })

export const useDiscoverRow = (f: CatalogFilters) =>
  useQuery({ queryKey: ['discover', f, 'row'], queryFn: () => getDiscover({ ...f, page: 1 }), staleTime: STALE, retry })

export const useGenres = (kind: MediaKind) =>
  useQuery({ queryKey: ['genres', kind], queryFn: () => getGenres(kind), staleTime: STALE, retry })

export const useProviders = () =>
  useQuery({ queryKey: ['providers'], queryFn: getProviders, staleTime: STALE, retry })

export const useTrending = () =>
  useQuery({ queryKey: ['trending'], queryFn: getTrending, staleTime: STALE, retry })

export const useSearch = (q: string) =>
  useInfiniteQuery({
    queryKey: ['search', q],
    queryFn: ({ pageParam }) => search(q, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
    enabled: q.trim().length >= 2,
    staleTime: STALE,
    retry,
  })

export const useTitle = (kind: MediaKind, id: number) =>
  useQuery({ queryKey: ['title', kind, id], queryFn: () => getTitle(kind, id), enabled: id > 0, staleTime: STALE, retry })

export const useActor = (id: number) =>
  useQuery({ queryKey: ['actor', id], queryFn: () => getActor(id), enabled: id > 0, staleTime: STALE, retry })
