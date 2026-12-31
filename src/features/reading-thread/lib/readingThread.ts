import { parseValidDate } from '../../../lib/utils/parseValidDate'

export {
  buildTimeline,
  clampEpisode,
  nextEpisodeAfter,
  sanitizeEpisodeInput,
  type TimelineEntry,
} from './episode'

/** Error codes from backend #504. */
export const READING_THREAD_ERROR = {
  /** No thread for this works (404). */
  notFound: 'READING_THREAD_ERROR_001',
  /** Not my memo (403). */
  notMine: 'READING_THREAD_ERROR_002',
  /** Memo does not exist (404). */
  memoNotFound: 'READING_THREAD_ERROR_003',
  /** A memo already exists for this episode (409). */
  duplicateEpisode: 'READING_THREAD_ERROR_005',
  /** Another user's library is private (403). */
  libraryPrivate: 'READING_THREAD_ERROR_006',
  /** Another user's thread is private (403). */
  threadPrivate: 'READING_THREAD_ERROR_007',
} as const

export const DUPLICATE_EPISODE_MESSAGE = '이미 메모를 남긴 회차예요.'

type ErrorResponse = { status?: number; data?: { code?: unknown; message?: unknown } }

const getErrorResponse = (error: unknown): ErrorResponse | undefined =>
  (error as { response?: ErrorResponse } | null)?.response

export const getApiErrorCode = (error: unknown): string | undefined => {
  const code = getErrorResponse(error)?.data?.code
  return typeof code === 'string' ? code : undefined
}

export const getApiErrorStatus = (error: unknown): number | undefined =>
  getErrorResponse(error)?.status

/** Only the server's message, never the whole response. */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const message = getErrorResponse(error)?.data?.message
  return typeof message === 'string' && message.trim() ? message : fallback
}

/** 409 on create/update: this episode already has my memo. */
export const isDuplicateEpisodeError = (error: unknown): boolean =>
  getApiErrorStatus(error) === 409 ||
  getApiErrorCode(error) === READING_THREAD_ERROR.duplicateEpisode

/** 404 on the summary: I (or they) have no thread for this works yet. */
export const isThreadNotFoundError = (error: unknown): boolean =>
  getApiErrorStatus(error) === 404 &&
  getApiErrorCode(error) === READING_THREAD_ERROR.notFound

export const isThreadPrivateError = (error: unknown): boolean => {
  const code = getApiErrorCode(error)
  return (
    code === READING_THREAD_ERROR.threadPrivate ||
    code === READING_THREAD_ERROR.libraryPrivate
  )
}

/** "22.12.29" as in the timeline design. */
export const formatMemoDate = (value?: string | null): string => {
  const d = parseValidDate(value)
  if (!d) return ''
  const yy = String(d.getFullYear() % 100).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yy}.${mm}.${dd}`
}
