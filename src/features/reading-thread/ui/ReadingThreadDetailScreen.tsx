import { Image } from 'expo-image'
import { Stack, useRouter } from 'expo-router'
import { useEffect, useMemo, useRef } from 'react'
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AdultThumbnail } from '../../../components/adult'
import { C, Gray, Magenta, Radius, Typography } from '../../../theme'
import { useMe } from '../../profile/hooks/useMe'
import type { ReadingThreadSummary } from '../api/readingThread.schema'
import {
  useReadingThreadMemos,
  useReadingThreadSummary,
  useUpdateReadingThreadVisibility,
} from '../hooks/useReadingThread'
import {
  buildTimeline,
  getApiErrorCode,
  nextEpisodeAfter,
  READING_THREAD_ERROR,
} from '../lib/readingThread'
import { ReadingThreadComposer } from './ReadingThreadComposer'
import { ReadingThreadPublicToggle } from './ReadingThreadPublicToggle'
import { ReadingThreadReviewCta } from './ReadingThreadReviewCta'
import { ReadingThreadTimeline } from './ReadingThreadTimeline'
import { useReadingThreadMemoActions } from './useReadingThreadMemoActions'

const backIcon = require('../../../../assets/icons/common/back.svg')
const lockIcon = require('../../../../assets/icons/profile/icon-lib-lock.png')

type Props = {
  userId: number
  worksId: number
}

/**
 * 읽는 타래 상세 (plan 4-2 ~ 5-2, Figma 11898:58907 / 11900:66619).
 * Mine: visibility toggle, ⋮ per memo, review CTA, bottom composer.
 * Someone else's: read-only, with my "내 진도" placed in their timeline.
 */
export function ReadingThreadDetailScreen({ userId, worksId }: Props) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { data: me } = useMe()
  const myUserId = typeof me?.userId === 'number' ? me.userId : null
  const isMine = myUserId != null && myUserId === userId

  const summaryQuery = useReadingThreadSummary(userId, worksId)
  const summary = summaryQuery.data
  const canReadMemos = summary != null && !summary.isLocked
  const memosQuery = useReadingThreadMemos(userId, worksId, { enabled: canReadMemos })
  const visibilityMutation = useUpdateReadingThreadVisibility(userId, worksId)
  const memoActions = useReadingThreadMemoActions(userId, worksId)

  const memos = useMemo(
    () => memosQuery.data?.pages.flatMap((page) => page.content) ?? [],
    [memosQuery.data?.pages],
  )
  const entries = useMemo(
    () =>
      buildTimeline(
        memos,
        isMine ? null : summary?.myLastEpisode,
        !memosQuery.hasNextPage,
      ),
    [isMine, memos, memosQuery.hasNextPage, summary?.myLastEpisode],
  )

  const goBack = () => {
    if (router.canGoBack()) {
      router.back()
      return
    }
    router.replace('/(tabs)/library' as never)
  }

  // My last memo deleted: the thread is gone, so is this screen. Only react to
  // a thread that was shown and then vanished — a cached "no thread" (e.g. from
  // the write screen before the first memo) must not bounce us on mount.
  const hadThreadRef = useRef(false)
  if (summary != null) hadThreadRef.current = true
  const threadGone =
    isMine && hadThreadRef.current && summaryQuery.isSuccess && !summaryQuery.isFetching && summary == null
  useEffect(() => {
    if (threadGone) goBack()
  }, [threadGone])

  const showReviewCta = isMine && summary != null && summary.review == null
  const openReviewWrite = () => router.push(`/review/write?worksId=${worksId}` as never)

  const renderBody = () => {
    if (summaryQuery.isLoading || threadGone) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color={C.primary} />
        </View>
      )
    }

    if (summaryQuery.isError) {
      const code = getApiErrorCode(summaryQuery.error)
      return code === READING_THREAD_ERROR.libraryPrivate ? (
        <LockedState message="비공개된 서재예요" />
      ) : (
        <View style={styles.centered}>
          <Text style={styles.stateText}>타래를 불러오지 못했어요.</Text>
        </View>
      )
    }

    if (!summary) {
      return (
        <View style={styles.centered}>
          <Text style={styles.stateText}>아직 남긴 타래가 없어요.</Text>
        </View>
      )
    }

    const header = (
      <View>
        {isMine ? (
          <View style={styles.toggleRow}>
            <ReadingThreadPublicToggle
              variant="inline"
              isPublic={summary.isPublic ?? true}
              disabled={visibilityMutation.isPending}
              onToggle={() => visibilityMutation.mutate(!(summary.isPublic ?? true))}
            />
          </View>
        ) : null}
        <ThreadWorksCard summary={summary} onPress={() => router.push(`/works/${worksId}` as const)} />
      </View>
    )

    if (summary.isLocked) {
      return (
        <>
          {header}
          <LockedState message="비공개된 타래예요" />
        </>
      )
    }

    return (
      <FlatList
        data={[0]}
        keyExtractor={() => 'timeline'}
        ListHeaderComponent={header}
        renderItem={() => (
          <View style={styles.timelineWrap}>
            {memosQuery.isLoading ? (
              <ActivityIndicator size="small" color={C.primary} style={styles.loader} />
            ) : memosQuery.isError ? (
              <Text style={styles.stateText}>메모를 불러오지 못했어요.</Text>
            ) : (
              <ReadingThreadTimeline
                entries={entries}
                continueRail={showReviewCta}
                isMine={isMine}
                onPressLike={memoActions.onPressLike}
                onEdit={memoActions.onEdit}
                onDelete={memoActions.onDelete}
              />
            )}
            {memosQuery.isFetchingNextPage ? (
              <ActivityIndicator size="small" color={C.primary} style={styles.loader} />
            ) : null}
            {showReviewCta && !memosQuery.hasNextPage ? (
              <ReadingThreadReviewCta
                nickname={me?.nickName}
                hasEntriesAbove={entries.length > 0}
                onPress={openReviewWrite}
              />
            ) : null}
          </View>
        )}
        onEndReached={() => {
          if (memosQuery.hasNextPage && !memosQuery.isFetchingNextPage) {
            void memosQuery.fetchNextPage()
          }
        }}
        onEndReachedThreshold={0.3}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: isMine ? 24 : insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      />
    )
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          onPress={goBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="뒤로가기"
        >
          <Image source={backIcon} style={styles.headerIcon} contentFit="contain" />
        </Pressable>
        <Text style={styles.headerTitle}>읽는 타래</Text>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.body}>{renderBody()}</View>

      {isMine && summary ? (
        <ReadingThreadComposer
          worksId={worksId}
          defaultEpisode={nextEpisodeAfter(summary.lastEpisode)}
          editingMemo={memoActions.editingMemo}
          onCancelEdit={memoActions.cancelEdit}
          bottomInset={insets.bottom}
        />
      ) : null}

      {memoActions.deleteModal}
    </KeyboardAvoidingView>
  )
}

function ThreadWorksCard({
  summary,
  onPress,
}: {
  summary: ReadingThreadSummary
  onPress: () => void
}) {
  const { works } = summary
  const meta = [works.artistName, works.worksType].filter(Boolean).join(' · ')
  const progress = [
    summary.lastEpisode != null ? `${summary.lastEpisode}화까지` : null,
    summary.memoCount != null ? `${summary.memoCount}개` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Pressable
      style={({ pressed }) => [styles.worksCard, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={works.worksName ?? '작품'}
    >
      <View style={styles.coverWrap}>
        <AdultThumbnail
          isAdultOnly={works.isAdultOnly}
          isBlinded={works.isBlinded}
          style={styles.cover}
        >
          {works.thumbnailUrl ? (
            <Image source={{ uri: works.thumbnailUrl }} style={styles.cover} contentFit="cover" />
          ) : (
            <View style={styles.cover} />
          )}
        </AdultThumbnail>
      </View>
      <View style={styles.worksInfo}>
        <Text style={styles.worksTitle} numberOfLines={2}>
          {works.worksName ?? ''}
        </Text>
        {meta ? (
          <Text style={styles.worksMeta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
        <View style={styles.chipRow}>
          <View style={styles.threadChip}>
            <Text style={styles.threadChipText}>읽는 타래</Text>
          </View>
          {progress ? <Text style={styles.progressText}>{progress}</Text> : null}
        </View>
      </View>
    </Pressable>
  )
}

function LockedState({ message }: { message: string }) {
  return (
    <View style={styles.centered}>
      <Image source={lockIcon} style={styles.lockIcon} contentFit="contain" />
      <Text style={styles.lockedText}>{message}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    paddingHorizontal: 16,
  },
  headerButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 24,
    height: 24,
  },
  headerTitle: {
    ...Typography.body1Medium,
    color: C.text,
  },
  body: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateText: {
    ...Typography.body2Medium,
    color: C.textMuted,
    textAlign: 'center',
    paddingVertical: 16,
  },
  lockIcon: {
    width: 100,
    height: 100,
  },
  lockedText: {
    marginTop: 20,
    ...Typography.heading2,
    color: Gray[900],
    textAlign: 'center',
  },
  toggleRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  worksCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.divider,
  },
  coverWrap: {
    width: 87,
    height: 116,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: C.divider,
  },
  cover: {
    width: 87,
    height: 116,
  },
  worksInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  worksTitle: {
    ...Typography.body2Medium,
    color: C.text,
  },
  worksMeta: {
    ...Typography.caption1Medium,
    color: Gray[500],
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  threadChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    backgroundColor: Magenta[50],
  },
  threadChipText: {
    ...Typography.caption2Bold,
    color: C.primary,
  },
  progressText: {
    ...Typography.caption1Medium,
    color: C.primary,
  },
  timelineWrap: {
    paddingTop: 8,
  },
  loader: {
    marginVertical: 16,
  },
  pressed: {
    opacity: 0.75,
  },
})
