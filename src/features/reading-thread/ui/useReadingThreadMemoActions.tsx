import { useState } from 'react'
import { Alert } from 'react-native'
import { isAdultVerificationRequiredError } from '../../../lib/api/adultVerificationRequired'
import { isRateLimitedError } from '../../../lib/api/rateLimit'
import { useNoticeStore } from '../../../store/notice.store'
import { FeedDeleteConfirmModal } from '../../feed/ui/FeedDeleteConfirmModal'
import type { ReadingThreadMemo } from '../api/readingThread.schema'
import {
  useDeleteReadingThreadMemo,
  useToggleReadingThreadMemoLike,
} from '../hooks/useReadingThread'
import { getApiErrorMessage, isThreadPrivateError } from '../lib/readingThread'

/**
 * Like / edit / delete for one thread's memos, shared by the record page and
 * the thread detail. Render `deleteModal` once in the screen.
 */
export function useReadingThreadMemoActions(userId: number, worksId: number) {
  const likeMutation = useToggleReadingThreadMemoLike(userId, worksId)
  const deleteMutation = useDeleteReadingThreadMemo()
  const [editingMemo, setEditingMemo] = useState<ReadingThreadMemo | null>(null)
  const [deletingMemo, setDeletingMemo] = useState<ReadingThreadMemo | null>(null)

  const onPressLike = (memo: ReadingThreadMemo) => {
    likeMutation.mutate(memo.memoId, {
      onError: (error) => {
        if (isAdultVerificationRequiredError(error) || isRateLimitedError(error)) return
        useNoticeStore
          .getState()
          .showNotice(
            isThreadPrivateError(error)
              ? '비공개된 타래예요.'
              : '좋아요를 반영하지 못했어요. 잠시 후 다시 시도해 주세요.',
          )
      },
    })
  }

  const confirmDelete = async () => {
    if (!deletingMemo) return
    try {
      await deleteMutation.mutateAsync(deletingMemo.memoId)
      if (editingMemo?.memoId === deletingMemo.memoId) setEditingMemo(null)
    } catch (error) {
      Alert.alert('메모 삭제 실패', getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.'))
    }
  }

  const deleteModal = (
    <FeedDeleteConfirmModal
      visible={deletingMemo != null}
      type="memo"
      onClose={() => setDeletingMemo(null)}
      onConfirm={confirmDelete}
    />
  )

  return {
    editingMemo,
    cancelEdit: () => setEditingMemo(null),
    onPressLike,
    onEdit: setEditingMemo,
    onDelete: setDeletingMemo,
    deleteModal,
  }
}
