import { z } from 'zod'

// Backend #504 (dev-e07f425). Fields the server documents as nullable are
// nullish here so one missing value does not reject the whole page.

const NumberLike = z.preprocess((v) => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}, z.number().nullable())

export const ReadingThreadWorksSchema = z.object({
  worksId: z.number(),
  worksName: z.string().nullish(),
  artistName: z.string().nullish(),
  thumbnailUrl: z.string().nullish(),
  worksType: z.string().nullish(),
  isAdultOnly: z.boolean().nullish(),
  isBlinded: z.boolean().nullish(),
})

export const ReadingThreadReviewSchema = z.object({
  reviewId: z.number(),
  // Sent as a string ("4.5"); null when only a thread exists.
  rating: NumberLike.optional(),
  content: z.string().nullish(),
  isSpoiler: z.boolean().nullish(),
  spoilerScript: z.string().nullish(),
  likeCount: z.number().nullish(),
  createdAt: z.string().nullish(),
})

/** GET /reading-threads/users/{userId}/works/{worksId} */
export const ReadingThreadSummarySchema = z.object({
  threadId: z.number(),
  userId: z.number(),
  works: ReadingThreadWorksSchema,
  isPublic: z.boolean().nullish(),
  /** Another user's private thread: memoCount and lastEpisode are null. */
  isLocked: z.boolean().nullish(),
  memoCount: z.number().nullish(),
  /** Highest episode with a memo in this thread. */
  lastEpisode: z.number().nullish(),
  /** Viewer's own highest episode on this works; null without a thread. */
  myLastEpisode: z.number().nullish(),
  startedAt: z.string().nullish(),
  review: ReadingThreadReviewSchema.nullish(),
})

export const ReadingThreadMemoSchema = z.object({
  memoId: z.number(),
  episode: z.number(),
  content: z.string(),
  createdAt: z.string().nullish(),
  likeCount: z.number().nullish(),
  isLiked: z.boolean().nullish(),
})

/** POST /memos and PATCH /memos/{memoId} */
export const ReadingThreadMemoWriteResultSchema = z.object({
  memoId: z.number(),
  episode: z.number(),
  content: z.string(),
  createdAt: z.string().nullish(),
})

export const ReadingThreadMemoLikeResultSchema = z.object({
  memoId: z.number(),
  isLiked: z.boolean(),
  likeCount: z.number(),
})

export type ReadingThreadSummary = z.infer<typeof ReadingThreadSummarySchema>
export type ReadingThreadReview = z.infer<typeof ReadingThreadReviewSchema>
export type ReadingThreadMemo = z.infer<typeof ReadingThreadMemoSchema>
export type ReadingThreadMemoWriteResult = z.infer<
  typeof ReadingThreadMemoWriteResultSchema
>
export type ReadingThreadMemoLikeResult = z.infer<
  typeof ReadingThreadMemoLikeResultSchema
>
