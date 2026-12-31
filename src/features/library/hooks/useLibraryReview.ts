import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import {
  getLibraryReview,
  type LibraryReviewFilter,
  type LibraryReviewSort,
} from '../api/library.api'

type Params = { filter?: LibraryReviewFilter; sort?: LibraryReviewSort }

export const LIBRARY_REVIEW_QUERY_KEY = ['libraryReview'] as const

export const useLibraryReviewInfinite = ({
  filter = 'ALL',
  sort = 'LATEST',
}: Params = {}) =>
  useInfiniteQuery({
    queryKey: [...LIBRARY_REVIEW_QUERY_KEY, filter, sort],
    queryFn: ({ pageParam }) =>
      getLibraryReview({ filter, sort, page: Number(pageParam) }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const slice = lastPage.result
      if (slice.last || slice.empty) return undefined
      return (slice.number ?? 0) + 1
    },
    // Filter/sort switches keep the current list on screen until the new one lands.
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: 0,
  })
