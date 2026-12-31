import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { C, Gray, Typography } from '../../../theme'
import type { ReadingThreadMemo } from '../api/readingThread.schema'
import { useReadingThreadMemos, useReadingThreadSummary } from '../hooks/useReadingThread'
import { buildTimeline } from '../lib/readingThread'
import { ReadingThreadTimeline } from './ReadingThreadTimeline'

const arrowIcon = require('../../../../assets/icons/common/icon-arrow-forward-small.svg')
const lockIcon = require('../../../../assets/icons/reading-thread/icon-lock-small.svg')

type Props = {
  userId: number
  worksId: number
  isMine: boolean
  onPressLike: (memo: ReadingThreadMemo) => void
  onEdit?: (memo: ReadingThreadMemo) => void
  onDelete?: (memo: ReadingThreadMemo) => void
}

/**
 * "읽는 타래 23 >" block under a review on the record page (plan 4-1,
 * Figma 11898:58241). Shows the first page of the timeline; the title row
 * opens the thread detail. Renders nothing when there is no thread.
 */
export function ReadingThreadRecordSection({
  userId,
  worksId,
  isMine,
  onPressLike,
  onEdit,
  onDelete,
}: Props) {
  const router = useRouter()
  const summaryQuery = useReadingThreadSummary(userId, worksId)
  const summary = summaryQuery.data
  const canReadMemos = summary != null && !summary.isLocked
  const memosQuery = useReadingThreadMemos(userId, worksId, { enabled: canReadMemos })

  const firstPage = memosQuery.data?.pages[0]
  const hasMore = (memosQuery.data?.pages.length ?? 0) > 1 || firstPage?.last === false
  const memos = useMemo(
    () => memosQuery.data?.pages.flatMap((page) => page.content) ?? [],
    [memosQuery.data?.pages],
  )
  const entries = useMemo(
    () => buildTimeline(memos, isMine ? null : summary?.myLastEpisode, !hasMore),
    [hasMore, isMine, memos, summary?.myLastEpisode],
  )

  if (!summary) return null

  const openDetail = () => router.push(`/reading-thread/${userId}/${worksId}` as never)

  return (
    <View style={styles.section}>
      <Pressable
        style={({ pressed }) => [styles.titleRow, pressed && !summary.isLocked && styles.pressed]}
        onPress={openDetail}
        disabled={!!summary.isLocked}
        accessibilityRole="button"
        accessibilityLabel="읽는 타래 전체 보기"
      >
        <View style={styles.titleLeft}>
          <Text style={styles.title}>읽는 타래</Text>
          {summary.isLocked ? (
            <View style={styles.lockedRow}>
              <Text style={styles.lockedText}>타래 비공개</Text>
              <Image source={lockIcon} style={styles.lockIcon} contentFit="contain" />
            </View>
          ) : summary.memoCount != null ? (
            <Text style={styles.count}>{summary.memoCount}</Text>
          ) : null}
        </View>
        {summary.isLocked ? null : (
          <Image source={arrowIcon} style={styles.arrow} contentFit="contain" />
        )}
      </Pressable>

      {summary.isLocked ? null : memosQuery.isLoading ? (
        <ActivityIndicator size="small" color={C.primary} style={styles.loader} />
      ) : memosQuery.isError ? (
        <Text style={styles.stateText}>메모를 불러오지 못했어요.</Text>
      ) : (
        <ReadingThreadTimeline
          entries={entries}
          isMine={isMine}
          onPressLike={onPressLike}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}

      {hasMore && !summary.isLocked ? (
        <Pressable
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          onPress={openDetail}
          accessibilityRole="button"
        >
          <Text style={styles.moreText}>타래 전체 보기</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    borderTopColor: C.divider,
    paddingBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.body1Medium,
    color: C.text,
  },
  count: {
    ...Typography.body1Medium,
    color: Gray[300],
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  lockedText: {
    ...Typography.caption1Medium,
    color: Gray[500],
  },
  lockIcon: {
    width: 12,
    height: 12,
  },
  arrow: {
    width: 24,
    height: 24,
  },
  loader: {
    marginVertical: 16,
  },
  stateText: {
    ...Typography.body2Medium,
    color: C.textMuted,
    textAlign: 'center',
    paddingVertical: 16,
  },
  moreButton: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  moreText: {
    ...Typography.caption1Semibold,
    color: Gray[500],
  },
  pressed: {
    opacity: 0.7,
  },
})
