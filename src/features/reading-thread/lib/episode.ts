// Kept free of other imports so node --test can load the reading-thread helpers.

/** Server rules for a memo (backend #504). */
export const READING_THREAD_EPISODE_MIN = 1
export const READING_THREAD_EPISODE_MAX = 99999
export const READING_THREAD_MEMO_MAX_LENGTH = 500

export const clampEpisode = (value: number): number => {
  if (!Number.isFinite(value)) return READING_THREAD_EPISODE_MIN
  return Math.min(
    READING_THREAD_EPISODE_MAX,
    Math.max(READING_THREAD_EPISODE_MIN, Math.trunc(value)),
  )
}

/** Next episode after my progress; 1 when I have none yet. */
export const nextEpisodeAfter = (lastEpisode?: number | null): number =>
  lastEpisode != null && lastEpisode > 0
    ? clampEpisode(lastEpisode + 1)
    : READING_THREAD_EPISODE_MIN

/** Digits only, without leading zeros, capped at the server maximum. */
export const sanitizeEpisodeInput = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '')
  if (!digits) return ''
  const n = Number(digits)
  return String(Math.min(n, READING_THREAD_EPISODE_MAX))
}

export type TimelineEntry<M> =
  | { kind: 'memo'; memo: M }
  | { kind: 'progress'; episode: number }

/**
 * Places the viewer's "내 진도 N화" marker after the last memo at or below N.
 * Memos arrive episode-ascending; the marker is left out when there is none.
 * While later pages are still unloaded (`isComplete` false) a marker past the
 * last loaded memo waits, so it does not land above memos not fetched yet.
 */
export const buildTimeline = <M extends { episode: number }>(
  memos: M[],
  progressEpisode?: number | null,
  isComplete = true,
): TimelineEntry<M>[] => {
  const entries: TimelineEntry<M>[] = []
  let placed = progressEpisode == null
  for (const memo of memos) {
    if (!placed && memo.episode > (progressEpisode as number)) {
      entries.push({ kind: 'progress', episode: progressEpisode as number })
      placed = true
    }
    entries.push({ kind: 'memo', memo })
  }
  if (!placed && isComplete) {
    entries.push({ kind: 'progress', episode: progressEpisode as number })
  }
  return entries
}
