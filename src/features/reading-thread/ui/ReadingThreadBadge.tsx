import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'
import { C, Gray, Typography } from '../../../theme'

const lockIcon = require('../../../../assets/icons/reading-thread/icon-lock-small.svg')

type Props = {
  memoCount?: number | null
  /** Another user's private thread: "타래 비공개" with a lock instead of the count. */
  isLocked?: boolean | null
}

/** "읽는타래(23)" next to a library item's rating (plan 3-1, "타래 비공개" in 5-1). */
export function ReadingThreadBadge({ memoCount, isLocked }: Props) {
  if (isLocked) {
    return (
      <View style={styles.row}>
        <Text style={styles.lockedText}>타래 비공개</Text>
        <Image source={lockIcon} style={styles.lockIcon} contentFit="contain" />
      </View>
    )
  }
  if (memoCount == null) return null
  return <Text style={styles.countText}>{`읽는타래(${memoCount})`}</Text>
}

const styles = StyleSheet.create({
  row: {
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
  countText: {
    ...Typography.caption1Medium,
    color: C.primary,
  },
})
