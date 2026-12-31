import { z } from 'zod'
import { apiClient } from '../../../lib/api/axios-instance'
import { ApiEnvelopeSchema, SliceSchema } from '../../library/api/library.schema'
import {
  ReadingThreadMemoLikeResultSchema,
  ReadingThreadMemoSchema,
  ReadingThreadMemoWriteResultSchema,
  ReadingThreadSummarySchema,
} from './readingThread.schema'

export {
  READING_THREAD_EPISODE_MAX,
  READING_THREAD_EPISODE_MIN,
  READING_THREAD_MEMO_MAX_LENGTH,
} from '../lib/episode'

const BASE = '/api/v1/reading-threads'

// GET /api/v1/reading-threads/users/{userId}/works/{worksId}
// For my own thread pass my own userId (the backend says so for this API).
export const getReadingThreadSummary = async (params: {
  userId: number
  worksId: number
}) => {
  const res = await apiClient.get(
    `${BASE}/users/${params.userId}/works/${params.worksId}`,
  )
  return ApiEnvelopeSchema(ReadingThreadSummarySchema).parse(res.data).result
}

// GET /api/v1/reading-threads/users/{userId}/works/{worksId}/memos?page=
// Episode ascending, 20 per page.
export const getReadingThreadMemos = async (params: {
  userId: number
  worksId: number
  page?: number
}) => {
  const res = await apiClient.get(
    `${BASE}/users/${params.userId}/works/${params.worksId}/memos`,
    { params: { page: params.page ?? 0 } },
  )
  return ApiEnvelopeSchema(SliceSchema(ReadingThreadMemoSchema)).parse(res.data)
    .result
}

// POST /api/v1/reading-threads/memos
// isPublic only counts for the works' first memo; the server ignores it after.
export const createReadingThreadMemo = async (payload: {
  worksId: number
  episode: number
  content: string
  isPublic?: boolean
}) => {
  const res = await apiClient.post(`${BASE}/memos`, payload)
  return ApiEnvelopeSchema(ReadingThreadMemoWriteResultSchema).parse(res.data)
    .result
}

// PATCH /api/v1/reading-threads/memos/{memoId} — both fields are required.
export const updateReadingThreadMemo = async (params: {
  memoId: number
  episode: number
  content: string
}) => {
  const res = await apiClient.patch(`${BASE}/memos/${params.memoId}`, {
    episode: params.episode,
    content: params.content,
  })
  return ApiEnvelopeSchema(ReadingThreadMemoWriteResultSchema).parse(res.data)
    .result
}

// DELETE /api/v1/reading-threads/memos/{memoId}
// Deleting the last memo deletes the thread too.
export const deleteReadingThreadMemo = async (memoId: number) => {
  const res = await apiClient.delete(`${BASE}/memos/${memoId}`)
  return ApiEnvelopeSchema(z.any()).parse(res.data).result
}

// POST /api/v1/reading-threads/memos/{memoId}/like — toggles.
export const toggleReadingThreadMemoLike = async (memoId: number) => {
  const res = await apiClient.post(`${BASE}/memos/${memoId}/like`)
  return ApiEnvelopeSchema(ReadingThreadMemoLikeResultSchema).parse(res.data)
    .result
}

// PUT /api/v1/reading-threads/works/{worksId}/visibility
export const updateReadingThreadVisibility = async (params: {
  worksId: number
  isPublic: boolean
}) => {
  const res = await apiClient.put(`${BASE}/works/${params.worksId}/visibility`, {
    isPublic: params.isPublic,
  })
  return ApiEnvelopeSchema(z.boolean()).parse(res.data).result
}
