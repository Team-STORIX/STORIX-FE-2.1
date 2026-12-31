// src/features/library/api/library.schema.ts
import { z } from 'zod'

/** 공통 API 래퍼(서버가 isSuccess/code/message/result/timestamp 형태로 주는 경우) */
export const ApiEnvelopeSchema = <T extends z.ZodTypeAny>(result: T) =>
  z.object({
    isSuccess: z.boolean(),
    code: z.string().optional(),
    message: z.string().optional(),
    result,
    timestamp: z.string().optional(),
  })

/** Spring Slice/Page 비슷한 형태(현재 네 프로젝트에서 slice로 쓰는 패턴) */
export const SliceSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    content: z.array(item),
    number: z.number().optional(),
    size: z.number().optional(),
    numberOfElements: z.number().optional(),
    last: z.boolean().optional(),
    empty: z.boolean().optional(),
    pageable: z.any().optional(),
    sort: z.any().optional(),
    first: z.boolean().optional(),
  })

/** 서재 내 작품 검색(무한스크롤) 아이템 */
export const LibrarySearchWorkSchema = z.object({
  worksId: z.number(),
  worksName: z.string().optional(),
  artistName: z.string().optional(),
  // Null for a blinded adult work, same as the [+] tab search. See the note on
  // PlusWorksSearchItemSchema: .optional() rejects null and takes the page with it.
  thumbnailUrl: z.string().nullish(),
  worksType: z.string().optional(),
  genre: z.string().optional(),
  platform: z.string().optional(),

  reviewId: z.number().nullish(),

  // rating이 string으로 내려올 수 있음 -> number로 변환
  rating: z.preprocess((v) => {
    if (v === null || v === undefined || v === '') return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  }, z.number().optional()),

  // Adult-only / blinded flags added with the adult-verification rollout.
  isAdultOnly: z.boolean().nullish(),
  isBlinded: z.boolean().nullish(),

  // Reading thread (backend #504). Null when the works has no thread.
  readingThreadId: z.number().nullish(),
  isThreadPublic: z.boolean().nullish(),
  /** Another user's private thread: shown locked, memoCount / lastEpisode null. */
  isThreadLocked: z.boolean().nullish(),
  memoCount: z.number().nullish(),
  lastEpisode: z.number().nullish(),
})

/** 최근 검색어 */
export const LibraryRecentKeywordsSchema = z.object({
  recentKeywords: z.array(z.string()),
})

/** 내 리뷰 작품 조회 아이템(필드는 UI에서 쓰는 최소만 안전하게) */
export const LibraryReviewItemSchema = z.object({
  worksId: z.number(),
  worksName: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  worksType: z.string().optional(),
  genre: z.string().optional(),
  platform: z.string().optional(),
  avgRating: z.number().nullable().optional(),
  description: z.string().optional(),
  artistName: z.string().nullable().optional(),
  // Null for a works with only a reading thread.
  reviewId: z.number().nullish(),
  rating: z.union([z.string(), z.number()]).nullable().optional(),
  reviewCount: z.number().nullable().optional(),
  // Adult-only / blinded flags added with the adult-verification rollout.
  isAdultOnly: z.boolean().nullish(),
  isBlinded: z.boolean().nullish(),

  // Reading thread (backend #504). Null when the works has no thread.
  readingThreadId: z.number().nullish(),
  isThreadPublic: z.boolean().nullish(),
  /** Another user's private thread: shown locked, memoCount / lastEpisode null. */
  isThreadLocked: z.boolean().nullish(),
  memoCount: z.number().nullish(),
  lastEpisode: z.number().nullish(),
})

export const LibraryReviewResultSchema = z.object({
  /** Works count per filter: ALL / RATING / READING_THREAD. */
  allCount: z.number().nullish(),
  totalReviewCount: z.number().optional(),
  readingThreadCount: z.number().nullish(),
  result: SliceSchema(LibraryReviewItemSchema),
})
