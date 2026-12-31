import { Image } from 'expo-image'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { isAdultVerificationRequiredError } from '../../../lib/api/adultVerificationRequired'
import { isRateLimitedError } from '../../../lib/api/rateLimit'
import { useNoticeStore } from '../../../store/notice.store'
import { C, Gray, Magenta, Typography } from '../../../theme'
import { WriteTargetWorkCard } from '../../plus/ui/WriteTargetWorkCard'
import { useMe } from '../../profile/hooks/useMe'
import { useWorksDetail } from '../../works/hooks/useWorksDetail'
import { READING_THREAD_MEMO_MAX_LENGTH } from '../api/readingThread.api'
import {
  useCreateReadingThreadMemo,
  useReadingThreadSummary,
} from '../hooks/useReadingThread'
import {
  DUPLICATE_EPISODE_MESSAGE,
  getApiErrorMessage,
  isDuplicateEpisodeError,
  nextEpisodeAfter,
} from '../lib/readingThread'
import { EpisodeStepper } from './EpisodeStepper'
import { ReadingThreadCompleteModal } from './ReadingThreadCompleteModal'
import { ReadingThreadPublicToggle } from './ReadingThreadPublicToggle'

const backIcon = require('../../../../assets/icons/common/back.svg')

function parseId(raw?: string | string[]) {
  const value = Array.isArray(raw) ? raw[0] : raw
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : undefined
}

/**
 * "+ → 타래 작성 → 작품 선택" lands here (plan 2-1, 2-2). Whether this is the
 * works' first memo comes from my own thread summary: 404 means first, and
 * only then is the visibility toggle shown.
 */
export function ReadingThreadWriteScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ worksId?: string }>()
  const worksId = parseId(params.worksId)

  const { data: me } = useMe()
  const myUserId = typeof me?.userId === 'number' ? me.userId : undefined

  const worksQuery = useWorksDetail(worksId ?? 0)
  const summaryQuery = useReadingThreadSummary(myUserId, worksId)
  const createMutation = useCreateReadingThreadMemo()

  const summary = summaryQuery.data
  // Wait for a fresh read: a cached "no thread" from earlier must not decide the
  // first-memo toggle or the starting episode.
  const isSummaryReady = summaryQuery.isSuccess && !summaryQuery.isFetching
  const isFirstMemo = isSummaryReady && summary == null

  const [episode, setEpisode] = useState(1)
  const [episodeInitialised, setEpisodeInitialised] = useState(false)
  const [text, setText] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [completeOpen, setCompleteOpen] = useState(false)

  // Later memos start after my progress (design: 148화 on a thread up to 147화).
  useEffect(() => {
    if (episodeInitialised || !isSummaryReady) return
    setEpisode(nextEpisodeAfter(summary?.myLastEpisode ?? summary?.lastEpisode))
    setEpisodeInitialised(true)
  }, [episodeInitialised, isSummaryReady, summary])

  const work = worksQuery.data
  const workMeta = useMemo(
    () =>
      [summary?.works.artistName ?? work?.author, work?.worksType ?? summary?.works.worksType]
        .filter(Boolean)
        .join(' · '),
    [summary?.works.artistName, summary?.works.worksType, work?.author, work?.worksType],
  )

  const content = text.trim()
  const canSubmit =
    !!worksId && isSummaryReady && content.length > 0 && !createMutation.isPending

  const leave = () => {
    if (router.canGoBack()) {
      router.back()
      return
    }
    router.replace('/(tabs)/library' as never)
  }

  const onSubmit = async () => {
    if (!canSubmit || !worksId) return
    try {
      await createMutation.mutateAsync({
        worksId,
        episode,
        content,
        ...(isFirstMemo ? { isPublic } : {}),
      })
      setCompleteOpen(true)
    } catch (error) {
      if (isDuplicateEpisodeError(error)) {
        useNoticeStore.getState().showNotice(DUPLICATE_EPISODE_MESSAGE)
        return
      }
      if (isAdultVerificationRequiredError(error) || isRateLimitedError(error)) return
      Alert.alert('타래 등록 실패', getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.'))
    }
  }

  const cardLoading =
    !!worksId && (worksQuery.isLoading || (!worksQuery.data && !worksQuery.isError))

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          onPress={leave}
          hitSlop={12}
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="뒤로가기"
        >
          <Image source={backIcon} style={styles.headerIcon} contentFit="contain" />
        </Pressable>

        <Text style={styles.headerTitle}>읽는 타래</Text>

        <Pressable
          onPress={() => void onSubmit()}
          disabled={!canSubmit}
          hitSlop={12}
          style={({ pressed }) => [styles.headerButton, pressed && canSubmit && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="완료"
        >
          {createMutation.isPending ? (
            <ActivityIndicator size="small" color={C.primary} />
          ) : (
            <Text style={[styles.submitText, canSubmit && styles.submitTextActive]}>완료</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.workSection}>
          <WriteTargetWorkCard
            title={work?.worksName ?? '작품 제목'}
            meta={workMeta}
            thumbnailUrl={work?.thumbnailUrl ?? undefined}
            loading={cardLoading}
          >
            {isSummaryReady ? <EpisodeStepper value={episode} onChange={setEpisode} /> : null}
          </WriteTargetWorkCard>

          {!worksId ? (
            <Text style={styles.warningText}>선택된 작품이 없어요. 작품을 먼저 골라 주세요.</Text>
          ) : worksQuery.isError ? (
            <Text style={styles.warningText}>
              작품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
            </Text>
          ) : summaryQuery.isError ? (
            <Text style={styles.warningText}>
              내 타래 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
            </Text>
          ) : null}
        </View>

        <Text style={styles.sectionHeading}>읽는 타래 작성</Text>

        <View style={styles.textareaWrap}>
          <TextInput
            value={text}
            onChangeText={(next) => setText(next.slice(0, READING_THREAD_MEMO_MAX_LENGTH))}
            maxLength={READING_THREAD_MEMO_MAX_LENGTH}
            multiline
            textAlignVertical="top"
            placeholder="이번 화를 읽으며 든 생각을 적어보세요!"
            placeholderTextColor={C.textMuted}
            style={styles.textarea}
          />
        </View>

        {isFirstMemo ? (
          <ReadingThreadPublicToggle
            isPublic={isPublic}
            onToggle={() => setIsPublic((prev) => !prev)}
          />
        ) : null}
      </ScrollView>

      <ReadingThreadCompleteModal
        visible={completeOpen}
        onFinish={() => {
          setCompleteOpen(false)
          leave()
        }}
        onWriteReview={() => {
          setCompleteOpen(false)
          if (worksId) router.replace(`/review/write?worksId=${worksId}` as never)
        }}
      />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: {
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
    minWidth: 40,
    height: 40,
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
  submitText: {
    ...Typography.body1Medium,
    color: C.textMuted,
  },
  submitTextActive: {
    color: Magenta[500],
  },
  pressed: {
    opacity: 0.6,
  },
  scroll: {
    flex: 1,
  },
  workSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: C.divider,
    gap: 12,
  },
  warningText: {
    ...Typography.caption1Medium,
    color: C.error,
  },
  sectionHeading: {
    ...Typography.heading2,
    color: C.text,
    marginTop: 24,
    paddingHorizontal: 20,
  },
  textareaWrap: {
    paddingHorizontal: 20,
  },
  textarea: {
    height: 240,
    width: '100%',
    marginTop: 16,
    padding: 0,
    ...Typography.body2Medium,
    color: Gray[700],
    textAlignVertical: 'top',
  },
})
