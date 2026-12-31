export type SortLatest = 'LATEST'

export type ApiEnvelope<T> = {
  isSuccess: boolean
  code: string
  message: string
  result: T
  timestamp: string
}

export type PageableSort = {
  unsorted: boolean
  sorted: boolean
  empty: boolean
}

export type Pageable = {
  unpaged: boolean
  pageNumber: number
  paged: boolean
  pageSize: number
  offset: number
  sort: PageableSort
}

export type PageResult<T> = {
  numberOfElements: number
  pageable: Pageable
  size: number
  content: T[]
  number: number
  sort: PageableSort
  first: boolean
  last: boolean
  empty: boolean
}

export type FavoriteWork = {
  worksId: number
  worksName: string
  artistName: string
  thumbnailUrl: string | null
  worksType: string
  isReviewed: boolean
  rating?: string
  isAdultOnly?: boolean
  isBlinded?: boolean
}

// Another user's favorites carry no review state of the viewer's own.
export type OtherUserFavoriteWork = Omit<FavoriteWork, 'isReviewed' | 'rating'>

export type OtherUserFavoriteWorksResponse = {
  totalFavoriteWorksCount: number
  result: PageResult<OtherUserFavoriteWork>
}

export type OtherUserLibraryWork = {
  worksId: number
  worksName: string
  artistName: string
  thumbnailUrl: string | null
  worksType: string
  genre: string
  /** Null for a works with only a reading thread. */
  reviewId: number | null
  rating: string | null
  isAdultOnly?: boolean
  isBlinded?: boolean
  readingThreadId?: number | null
  isThreadPublic?: boolean | null
  /** Private thread: shown locked, memoCount / lastEpisode null. */
  isThreadLocked?: boolean | null
  memoCount?: number | null
  lastEpisode?: number | null
}

// A private library answers isPublic=false, a zero count and an empty page.
export type OtherUserLibraryResponse = {
  isPublic: boolean
  /** Works count per filter: ALL / RATING / READING_THREAD. */
  allCount?: number | null
  totalReviewCount: number
  readingThreadCount?: number | null
  result: PageResult<OtherUserLibraryWork>
}

export type FavoriteArtist = {
  artistId: number
  profileImageUrl: string | null
  artistName: string
  profileDescription: string
}

export type FavoriteWorksResponse = {
  totalFavoriteWorksCount: number
  result: PageResult<FavoriteWork>
}

export type FavoriteArtistsResponse = {
  totalFavoriteArtistCount: number
  result: PageResult<FavoriteArtist>
}

export type RatingCountsMap = Record<string, number>

export type ReaderRatingsResponse = ApiEnvelope<{
  ratingCounts: RatingCountsMap
}>

export type HashtagRankingResponse = {
  rankings: Record<number, string>
}

export type FavoriteArtistPreview = {
  id: number
  name: string
  imageUrl: string | null
}

export type FavoriteWorkPreview = {
  id: number
  title: string
  author: string
  imageUrl: string | null
}
