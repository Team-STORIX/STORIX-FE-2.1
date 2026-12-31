import { Image } from 'expo-image'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { C, Magenta, Radius, Typography } from '../../../theme'
import { TimelineRail } from './ReadingThreadTimeline'

const arrowIcon = require('../../../../assets/icons/common/icon-arrow-forward-small.svg')

type Props = {
  nickname?: string | null
  /** Whether a timeline entry sits above, to join the rail. */
  hasEntriesAbove: boolean
  onPress: () => void
}

/** End of my own timeline when the works has no review yet (plan 4-1). */
export function ReadingThreadReviewCta({ nickname, hasEntriesAbove, onPress }: Props) {
  const name = nickname?.trim() || '나'
  return (
    <View style={styles.row}>
      <TimelineRail dotTop={22} isFirst={!hasEntriesAbove} isLast />
      <View style={styles.body}>
        <Text style={styles.copy}>
          {`아직 리뷰가 없어요!\n어서 ${name}님의 감상을 나눠주세요!`}
        </Text>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel="리뷰 작성하기"
        >
          <Text style={styles.buttonText}>리뷰 작성하기</Text>
          <Image
            source={arrowIcon}
            style={styles.arrow}
            contentFit="contain"
            tintColor={C.primary}
          />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  body: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  copy: {
    ...Typography.body2Medium,
    color: C.text,
  },
  button: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Magenta[100],
    backgroundColor: Magenta[50],
  },
  buttonText: {
    ...Typography.body2Bold,
    color: C.primary,
  },
  arrow: {
    width: 20,
    height: 20,
  },
  pressed: {
    opacity: 0.75,
  },
})
