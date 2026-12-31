import { z } from 'zod'
import { apiClient } from '../../../lib/api/axios-instance'
import {
  ApiEnvelopeSchema,
  LibraryRecentKeywordsSchema,
  LibraryReviewResultSchema,
  LibrarySearchWorkSchema,
  SliceSchema,
} from './library.schema'

export type LibraryReviewSort = 'LATEST' | 'DESC_RATING' | 'ASC_RATING'

/** ALL: rating, review or thread. READING_THREAD: works with a thread memo. */
export type LibraryReviewFilter = 'ALL' | 'RATING' | 'READING_THREAD'

// GET /api/v1/library/search/works?keyword=&page=
const LibrarySearchWorksResponseSchema = ApiEnvelopeSchema(
  SliceSchema(LibrarySearchWorkSchema),
)

export const getLibrarySearchWorks = async (params: {
  keyword: string
  page?: number
}) => {
  const { keyword, page = 0 } = params
  const res = await apiClient.get('/api/v1/library/search/works', {
    params: { keyword, page },
  })
  return LibrarySearchWorksResponseSchema.parse(res.data).result
}

// GET /api/v1/library/search/recent
const LibraryRecentResponseSchema = z.preprocess(
  (raw) => {
    const response = raw as {
      result?: { result?: unknown } | unknown
    } | null
    const result = response?.result

    if (result && typeof result === 'object' && 'result' in result) {
      return { ...response, result: result.result }
    }

    return raw
  },
  ApiEnvelopeSchema(LibraryRecentKeywordsSchema),
)

export const getLibraryRecentKeywords = async () => {
  const res = await apiClient.get('/api/v1/library/search/recent')
  return LibraryRecentResponseSchema.parse(res.data).result
}

// DELETE /api/v1/library/search/recent?keyword=
export const deleteLibraryRecentKeyword = async (params: {
  keyword: string
}) => {
  const res = await apiClient.delete('/api/v1/library/search/recent', {
    params: { keyword: params.keyword.trim() },
  })
  return ApiEnvelopeSchema(z.any()).parse(res.data).result
}

// GET /api/v1/library/review?filter=&sort=&page=
const LibraryReviewResponseSchema = ApiEnvelopeSchema(LibraryReviewResultSchema)

export const getLibraryReview = async (params: {
  filter?: LibraryReviewFilter
  sort?: LibraryReviewSort
  page?: number
}) => {
  const { filter = 'ALL', sort = 'LATEST', page = 0 } = params
  const res = await apiClient.get('/api/v1/library/review', {
    params: { filter, sort, page },
  })
  return LibraryReviewResponseSchema.parse(res.data).result
}
