export type LibraryUiWork = {
  id: number
  reviewId?: number
  title: string
  meta: string
  thumb: string
  rating: number
  /** False for a works with only a reading thread: no star badge. */
  hasRating?: boolean
  reviewCount: number
  isAdultOnly?: boolean
  isBlinded?: boolean
  readingThreadId?: number
  /** Memos in the thread: "읽는타래(23)". */
  memoCount?: number
  /** Highest episode with a memo: "230화" on the gallery spine. */
  lastEpisode?: number
  /** Another user's private thread. */
  isThreadLocked?: boolean
}

type LibraryApiItem = {
  worksId: number
  worksName?: string | null
  artistName?: string | null
  worksType?: string | null
  thumbnailUrl?: string | null
  reviewId?: number | null
  rating?: string | number | null
  avgRating?: number | null
  reviewCount?: number | null
  isAdultOnly?: boolean | null
  isBlinded?: boolean | null
  readingThreadId?: number | null
  isThreadLocked?: boolean | null
  memoCount?: number | null
  lastEpisode?: number | null
}

const toNumber = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

/** Library rows from my library, another user's library or library search. */
export function toLibraryUiWork(item: LibraryApiItem): LibraryUiWork {
  const rating = toNumber(item.rating)
  return {
    id: item.worksId,
    reviewId: item.reviewId ?? undefined,
    title: item.worksName ?? '',
    meta: [item.artistName ?? '', item.worksType ?? ''].filter(Boolean).join(' · '),
    thumb: item.thumbnailUrl ?? '',
    rating: rating ?? toNumber(item.avgRating) ?? 0,
    hasRating: rating != null,
    reviewCount: item.reviewCount ?? (item.reviewId ? 1 : 0),
    isAdultOnly: item.isAdultOnly ?? false,
    isBlinded: item.isBlinded ?? undefined,
    readingThreadId: item.readingThreadId ?? undefined,
    memoCount: item.memoCount ?? undefined,
    lastEpisode: item.lastEpisode ?? undefined,
    isThreadLocked: item.isThreadLocked ?? undefined,
  }
}
