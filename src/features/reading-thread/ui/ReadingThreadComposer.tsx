import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { isAdultVerificationRequiredError } from '../../../lib/api/adultVerificationRequired'
import { isRateLimitedError } from '../../../lib/api/rateLimit'
import { useNoticeStore } from '../../../store/notice.store'
import { C, Gray, Magenta, Radius, Typography } from '../../../theme'
import { READING_THREAD_MEMO_MAX_LENGTH } from '../api/readingThread.api'
import type { ReadingThreadMemo } from '../api/readingThread.schema'
import {
  useCreateReadingThreadMemo,
  useUpdateReadingThreadMemo,
} from '../hooks/useReadingThread'
import {
  DUPLICATE_EPISODE_MESSAGE,
  getApiErrorMessage,
  isDuplicateEpisodeError,
} from '../lib/readingThread'
import { EpisodeInputSheet } from './EpisodeInputSheet'
import { ReadingThreadCompleteModal } from './ReadingThreadCompleteModal'

const arrowDownIcon = require('../../../../assets/icons/common/arrow-down.svg')
const sendIcon = require('../../../../assets/icons/reading-thread/icon-send.svg')

type Props = {
  worksId: number
  /** Episode the chip starts on: my progress + 1. */
  defaultEpisode: number
  /** A memo picked from the ⋮ menu; the composer then edits it in place. */
  editingMemo?: ReadingThreadMemo | null
  onCancelEdit?: () => void
  bottomInset?: number
}

/**
 * Bottom input of my own record / thread detail (plan 4-3): episode chip,
 * "타래 남기기" field, n/500 counter and send. A new memo opens the complete
 * modal; a 409 (episode already has a memo) shows the shared notice toast.
 */
export function ReadingThreadComposer({
  worksId,
  defaultEpisode,
  editingMemo,
  onCancelEdit,
  bottomInset = 0,
}: Props) {
  const router = useRouter()
  const [episode, setEpisode] = useState(defaultEpisode)
  const [episodeTouched, setEpisodeTouched] = useState(false)
  const [text, setText] = useState('')
  const [episodeSheetOpen, setEpisodeSheetOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)

  const createMutation = useCreateReadingThreadMemo()
  const updateMutation = useUpdateReadingThreadMemo()
  const isPending = createMutation.isPending || updateMutation.isPending

  // Follow my progress until the user picks an episode themselves.
  useEffect(() => {
    if (!episodeTouched && !editingMemo) setEpisode(defaultEpisode)
  }, [defaultEpisode, editingMemo, episodeTouched])

  useEffect(() => {
    if (!editingMemo) return
    setEpisode(editingMemo.episode)
    setText(editingMemo.content)
    setEpisodeTouched(true)
  }, [editingMemo])

  const content = text.trim()
  const canSend = content.length > 0 && !isPending

  const resetDraft = () => {
    setText('')
    setEpisodeTouched(false)
  }

  const cancelEdit = () => {
    resetDraft()
    onCancelEdit?.()
  }

  const handleError = (error: unknown, failTitle: string) => {
    if (isDuplicateEpisodeError(error)) {
      useNoticeStore.getState().showNotice(DUPLICATE_EPISODE_MESSAGE)
      return
    }
    // The interceptor already raised its own prompt / notice for these.
    if (isAdultVerificationRequiredError(error) || isRateLimitedError(error)) return
    Alert.alert(failTitle, getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.'))
  }

  const send = async () => {
    if (!canSend) return
    if (editingMemo) {
      try {
        await updateMutation.mutateAsync({ memoId: editingMemo.memoId, episode, content })
        cancelEdit()
      } catch (error) {
        handleError(error, '메모 수정 실패')
      }
      return
    }

    try {
      await createMutation.mutateAsync({ worksId, episode, content })
      resetDraft()
      setCompleteOpen(true)
    } catch (error) {
      handleError(error, '메모 등록 실패')
    }
  }

  return (
    <View style={[styles.wrap, { paddingBottom: bottomInset + 12 }]}>
      {editingMemo ? (
        <View style={styles.editBar}>
          <Text style={styles.editText}>{`${editingMemo.episode}화 메모 수정 중`}</Text>
          <Pressable onPress={cancelEdit} hitSlop={8} accessibilityRole="button">
            <Text style={styles.editCancel}>취소</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.row}>
        <View style={styles.field}>
          <Pressable
            style={({ pressed }) => [styles.episodeChip, pressed && styles.pressed]}
            onPress={() => setEpisodeSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${episode}화, 회차 변경`}
          >
            <Text style={styles.episodeText}>{`${episode}화`}</Text>
            <Image
              source={arrowDownIcon}
              style={styles.episodeArrow}
              contentFit="contain"
              tintColor={C.primary}
            />
          </Pressable>

          <TextInput
            value={text}
            onChangeText={(next) => setText(next.slice(0, READING_THREAD_MEMO_MAX_LENGTH))}
            maxLength={READING_THREAD_MEMO_MAX_LENGTH}
            placeholder="타래 남기기"
            placeholderTextColor={Gray[400]}
            style={styles.input}
            multiline
            accessibilityLabel="타래 남기기"
          />

          <Text style={styles.counter}>
            {`${text.length}/${READING_THREAD_MEMO_MAX_LENGTH}`}
          </Text>
        </View>

        <Pressable
          style={[styles.sendButton, canSend ? styles.sendActive : styles.sendDisabled]}
          onPress={() => void send()}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel={editingMemo ? '메모 수정' : '메모 등록'}
        >
          <Image source={sendIcon} style={styles.sendIcon} contentFit="contain" />
        </Pressable>
      </View>

      <EpisodeInputSheet
        visible={episodeSheetOpen}
        initialEpisode={episode}
        onClose={() => setEpisodeSheetOpen(false)}
        onSubmit={(next) => {
          setEpisode(next)
          setEpisodeTouched(true)
          setEpisodeSheetOpen(false)
        }}
      />

      <ReadingThreadCompleteModal
        visible={completeOpen}
        onFinish={() => setCompleteOpen(false)}
        onWriteReview={() => {
          setCompleteOpen(false)
          router.push(`/review/write?worksId=${worksId}` as never)
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: C.divider,
    backgroundColor: C.card,
  },
  editBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  editText: {
    ...Typography.caption1Medium,
    color: Gray[600],
  },
  editCancel: {
    ...Typography.caption1Semibold,
    color: C.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  field: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Gray[200],
    backgroundColor: Gray[50],
  },
  episodeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 2,
    paddingVertical: 2,
    borderRadius: Radius.full,
    backgroundColor: Magenta[50],
  },
  episodeText: {
    ...Typography.caption1Semibold,
    color: C.primary,
  },
  episodeArrow: {
    width: 16,
    height: 16,
  },
  input: {
    flex: 1,
    maxHeight: 96,
    padding: 0,
    ...Typography.body2Medium,
    color: C.text,
  },
  counter: {
    ...Typography.caption2Medium,
    color: Gray[400],
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendActive: {
    backgroundColor: Gray[900],
  },
  sendDisabled: {
    backgroundColor: Gray[300],
  },
  sendIcon: {
    width: 22,
    height: 22,
  },
  pressed: {
    opacity: 0.7,
  },
})
