import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query'
import { LIBRARY_REVIEW_QUERY_KEY } from '../../library/hooks/useLibraryReview'
import {
  createReadingThreadMemo,
  deleteReadingThreadMemo,
  getReadingThreadMemos,
  getReadingThreadSummary,
  toggleReadingThreadMemoLike,
  updateReadingThreadMemo,
  updateReadingThreadVisibility,
} from '../api/readingThread.api'
import type {
  ReadingThreadMemo,
  ReadingThreadSummary,
} from '../api/readingThread.schema'
import { isThreadNotFoundError } from '../lib/readingThread'

export const READING_THREAD_QUERY_KEY = ['readingThread'] as const

export const readingThreadSummaryKey = (userId: number, worksId: number) =>
  [...READING_THREAD_QUERY_KEY, 'summary', userId, worksId] as const

export const readingThreadMemosKey = (userId: number, worksId: number) =>
  [...READING_THREAD_QUERY_KEY, 'memos', userId, worksId] as const

const isValidId = (id: number | null | undefined): id is number =>
  typeof id === 'number' && Number.isFinite(id) && id > 0

type MemosPage = Awaited<ReturnType<typeof getReadingThreadMemos>>

/**
 * Thread header for (userId, worksId). Resolves to null when there is no
 * thread (404 READING_THREAD_ERROR_001), so "first memo" is a value, not an error.
 */
export const useReadingThreadSummary = (
  userId: number | null | undefined,
  worksId: number | null | undefined,
  options: { enabled?: boolean } = {},
) =>
  useQuery({
    queryKey: readingThreadSummaryKey(userId ?? 0, worksId ?? 0),
    enabled: (options.enabled ?? true) && isValidId(userId) && isValidId(worksId),
    queryFn: async (): Promise<ReadingThreadSummary | null> => {
      try {
        return await getReadingThreadSummary({
          userId: userId as number,
          worksId: worksId as number,
        })
      } catch (error) {
        if (isThreadNotFoundError(error)) return null
        throw error
      }
    },
    staleTime: 30_000,
    retry: 0,
  })

export const useReadingThreadMemos = (
  userId: number | null | undefined,
  worksId: number | null | undefined,
  options: { enabled?: boolean } = {},
) =>
  useInfiniteQuery({
    queryKey: readingThreadMemosKey(userId ?? 0, worksId ?? 0),
    enabled: (options.enabled ?? true) && isValidId(userId) && isValidId(worksId),
    queryFn: ({ pageParam }) =>
      getReadingThreadMemos({
        userId: userId as number,
        worksId: worksId as number,
        page: Number(pageParam),
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.last || lastPage.empty) return undefined
      return (lastPage.number ?? 0) + 1
    },
    staleTime: 30_000,
    retry: 0,
  })

/** Everything a memo write can change: the thread, the library and works search. */
export const invalidateAfterMemoWrite = (qc: QueryClient) =>
  Promise.all([
    qc.invalidateQueries({ queryKey: READING_THREAD_QUERY_KEY }),
    qc.invalidateQueries({ queryKey: LIBRARY_REVIEW_QUERY_KEY, refetchType: 'all' }),
    qc.invalidateQueries({ queryKey: ['library', 'search'] }),
  ])

export const useCreateReadingThreadMemo = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createReadingThreadMemo,
    onSuccess: () => invalidateAfterMemoWrite(qc),
  })
}

export const useUpdateReadingThreadMemo = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: updateReadingThreadMemo,
    onSuccess: () => invalidateAfterMemoWrite(qc),
  })
}

export const useDeleteReadingThreadMemo = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteReadingThreadMemo,
    onSuccess: () => invalidateAfterMemoWrite(qc),
  })
}

/** Optimistic toggle in the cached pages; the server's count wins afterwards. */
export const useToggleReadingThreadMemoLike = (userId: number, worksId: number) => {
  const qc = useQueryClient()
  const key = readingThreadMemosKey(userId, worksId)

  const patchMemo = (
    memoId: number,
    patch: (memo: ReadingThreadMemo) => ReadingThreadMemo,
  ) =>
    qc.setQueryData<InfiniteData<MemosPage>>(key, (data) =>
      data
        ? {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              content: page.content.map((memo) =>
                memo.memoId === memoId ? patch(memo) : memo,
              ),
            })),
          }
        : data,
    )

  return useMutation({
    mutationFn: toggleReadingThreadMemoLike,
    onMutate: async (memoId: number) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<InfiniteData<MemosPage>>(key)
      patchMemo(memoId, (memo) => {
        const nextLiked = !memo.isLiked
        return {
          ...memo,
          isLiked: nextLiked,
          likeCount: Math.max(0, (memo.likeCount ?? 0) + (nextLiked ? 1 : -1)),
        }
      })
      return { previous }
    },
    onError: (_error, _memoId, context) => {
      if (context?.previous) qc.setQueryData(key, context.previous)
    },
    onSuccess: (result) => {
      patchMemo(result.memoId, (memo) => ({
        ...memo,
        isLiked: result.isLiked,
        likeCount: result.likeCount,
      }))
    },
  })
}

export const useUpdateReadingThreadVisibility = (userId: number, worksId: number) => {
  const qc = useQueryClient()
  const key = readingThreadSummaryKey(userId, worksId)

  return useMutation({
    mutationFn: (isPublic: boolean) =>
      updateReadingThreadVisibility({ worksId, isPublic }),
    onMutate: async (isPublic) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<ReadingThreadSummary | null>(key)
      if (previous) qc.setQueryData(key, { ...previous, isPublic })
      return { previous }
    },
    onError: (_error, _isPublic, context) => {
      if (context?.previous) qc.setQueryData(key, context.previous)
    },
    onSuccess: (isPublic) => {
      const current = qc.getQueryData<ReadingThreadSummary | null>(key)
      if (current) qc.setQueryData(key, { ...current, isPublic })
      void qc.invalidateQueries({ queryKey: LIBRARY_REVIEW_QUERY_KEY })
    },
  })
}
