import { Image } from 'expo-image'
import { useRef, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { C, Gray, Magenta, Radius, Typography } from '../../../theme'
import type { ReadingThreadMemo } from '../api/readingThread.schema'
import { formatMemoDate, type TimelineEntry } from '../lib/readingThread'

const likeIcon = require('../../../../assets/icons/common/icon-like.svg')
const likePinkIcon = require('../../../../assets/icons/common/icon-like-pink.svg')
const menuDotsIcon = require('../../../../assets/icons/common/menu-3dots.svg')

const RAIL_WIDTH = 12
const DOT_SIZE = 6

type MemoActions = {
  /** Owner only: shows the ⋮ menu with 수정 / 삭제. */
  isMine: boolean
  onPressLike: (memo: ReadingThreadMemo) => void
  onEdit?: (memo: ReadingThreadMemo) => void
  onDelete?: (memo: ReadingThreadMemo) => void
}

type Props = MemoActions & {
  entries: TimelineEntry<ReadingThreadMemo>[]
  /** Rail continues below the last entry (a footer like the review CTA follows). */
  continueRail?: boolean
}

/** Episode-ordered memo timeline with the viewer's "내 진도" marker (plan 4-2). */
export function ReadingThreadTimeline({ entries, continueRail = false, ...actions }: Props) {
  return (
    <View>
      {entries.map((entry, index) => {
        const rail = {
          isFirst: index === 0,
          isLast: index === entries.length - 1 && !continueRail,
        }
        return entry.kind === 'memo' ? (
          <MemoRow key={`memo-${entry.memo.memoId}`} memo={entry.memo} {...rail} {...actions} />
        ) : (
          <ProgressRow key={`progress-${entry.episode}`} episode={entry.episode} {...rail} />
        )
      })}
    </View>
  )
}

type RailPosition = { isFirst: boolean; isLast: boolean }

/** The rail column: a dot at `dotTop`, joined to the entries above and below. */
export function TimelineRail({ dotTop, isFirst, isLast }: RailPosition & { dotTop: number }) {
  return (
    <View style={styles.rail}>
      {isFirst ? null : <View style={[styles.line, { top: 0, height: dotTop }]} />}
      <View style={[styles.dot, { top: dotTop }]} />
      {isLast ? null : <View style={[styles.line, { top: dotTop, bottom: 0 }]} />}
    </View>
  )
}

function ProgressRow({ episode, ...rail }: RailPosition & { episode: number }) {
  return (
    <View style={styles.row}>
      <TimelineRail dotTop={14} {...rail} />
      <View style={styles.progressBody}>
        <View style={styles.progressChip}>
          <Text style={styles.progressText}>{`내 진도: ${episode}화`}</Text>
        </View>
      </View>
    </View>
  )
}

function MemoRow({
  memo,
  isFirst,
  isLast,
  isMine,
  onPressLike,
  onEdit,
  onDelete,
}: MemoActions & RailPosition & { memo: ReadingThreadMemo }) {
  const menuButtonRef = useRef<View>(null)
  const [menuTop, setMenuTop] = useState<number | null>(null)
  const dateText = formatMemoDate(memo.createdAt)

  const openMenu = () => {
    menuButtonRef.current?.measureInWindow((_x, y, _w, h) => setMenuTop(y + h + 4))
  }
  const closeMenu = () => setMenuTop(null)
  const runAfterClose = (action?: (memo: ReadingThreadMemo) => void) => {
    closeMenu()
    // Let the dropdown modal unmount before the next one (edit sheet, confirm) mounts.
    requestAnimationFrame(() => action?.(memo))
  }

  return (
    <View style={styles.row}>
      <TimelineRail dotTop={24} isFirst={isFirst} isLast={isLast} />

      <View style={styles.memoBody}>
        <View style={styles.memoHeader}>
          <Text style={styles.episode}>
            {`${memo.episode}화`}
            {dateText ? <Text style={styles.date}>{` · ${dateText}`}</Text> : null}
          </Text>
          {isMine ? (
            <Pressable
              ref={menuButtonRef}
              onPress={openMenu}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`${memo.episode}화 메모 메뉴`}
            >
              <Image source={menuDotsIcon} style={styles.menuIcon} contentFit="contain" />
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.content}>{memo.content}</Text>

        <Pressable
          style={({ pressed }) => [styles.likeButton, pressed && styles.pressed]}
          onPress={() => onPressLike(memo)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={memo.isLiked ? '메모 좋아요 취소' : '메모 좋아요'}
        >
          <Image
            source={memo.isLiked ? likePinkIcon : likeIcon}
            style={styles.likeIcon}
            contentFit="contain"
          />
          <Text style={styles.likeCount}>{memo.likeCount ?? 0}</Text>
        </Pressable>
      </View>

      {menuTop != null ? (
        <Modal transparent visible animationType="none" onRequestClose={closeMenu}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeMenu}>
            <View style={[styles.menu, { top: menuTop }]}>
              <Pressable style={styles.menuItem} onPress={() => runAfterClose(onEdit)}>
                <Text style={styles.menuText900}>메모 수정</Text>
              </Pressable>
              <View style={styles.menuDivider} />
              <Pressable style={styles.menuItem} onPress={() => runAfterClose(onDelete)}>
                <Text style={styles.menuText500}>메모 삭제</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  rail: {
    width: RAIL_WIDTH,
    position: 'relative',
  },
  line: {
    position: 'absolute',
    left: (RAIL_WIDTH - 1) / 2,
    width: 1,
    backgroundColor: C.primary,
  },
  dot: {
    position: 'absolute',
    left: (RAIL_WIDTH - DOT_SIZE) / 2,
    width: DOT_SIZE,
    height: DOT_SIZE,
    marginTop: -DOT_SIZE / 2,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: C.primary,
  },
  memoBody: {
    flex: 1,
    minWidth: 0,
    paddingTop: 14,
    paddingBottom: 8,
    gap: 8,
  },
  memoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  episode: {
    ...Typography.body2Medium,
    color: C.text,
    flexShrink: 1,
  },
  date: {
    ...Typography.body2Medium,
    color: Gray[400],
  },
  menuIcon: {
    width: 20,
    height: 20,
  },
  content: {
    ...Typography.body2Medium,
    color: Gray[800],
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  likeIcon: {
    width: 24,
    height: 24,
  },
  likeCount: {
    ...Typography.body2Medium,
    color: Gray[500],
  },
  progressBody: {
    flex: 1,
    paddingVertical: 6,
  },
  progressChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    backgroundColor: Magenta[50],
  },
  progressText: {
    ...Typography.caption2Bold,
    color: C.primary,
  },
  menu: {
    position: 'absolute',
    right: 16,
    width: 96,
    padding: 8,
    borderRadius: 4,
    backgroundColor: C.card,
    shadowColor: C.text,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  menuItem: {
    justifyContent: 'center',
  },
  menuText900: {
    ...Typography.body2Medium,
    color: Gray[900],
  },
  menuText500: {
    ...Typography.body2Medium,
    color: Gray[500],
  },
  menuDivider: {
    height: 1,
    backgroundColor: Gray[200],
    marginVertical: 6,
  },
  pressed: {
    opacity: 0.7,
  },
})
