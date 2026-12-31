import { Image } from 'expo-image'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { C, Gray, Typography } from '../../../theme'

const activeIcon = require('../../../../assets/icons/common/active.svg')
const deactiveIcon = require('../../../../assets/icons/common/deactive.svg')

type Props = {
  isPublic: boolean
  onToggle: () => void
  disabled?: boolean
  /**
   * section: the write screen's bottom row (heading + caption + toggle).
   * inline: the small label above the thread detail's works card.
   */
  variant?: 'section' | 'inline'
}

/** Per-works thread visibility. Shown only to the thread's owner. */
export function ReadingThreadPublicToggle({
  isPublic,
  onToggle,
  disabled = false,
  variant = 'section',
}: Props) {
  const toggle = (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: isPublic, disabled }}
      accessibilityLabel="타래 공개 여부"
      hitSlop={8}
      style={disabled ? styles.disabled : undefined}
    >
      <Image
        source={isPublic ? activeIcon : deactiveIcon}
        style={styles.toggleIcon}
        contentFit="contain"
      />
    </Pressable>
  )

  if (variant === 'inline') {
    return (
      <View style={styles.inlineRow}>
        <Text style={styles.inlineLabel}>타래 공개 여부</Text>
        {toggle}
      </View>
    )
  }

  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionHeading}>타래 공개 여부</Text>
      <View style={styles.sectionRight}>
        <Text style={styles.sectionCaption}>타래 공개 설정 허용</Text>
        {toggle}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  toggleIcon: {
    width: 33,
    height: 18,
  },
  disabled: {
    opacity: 0.5,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inlineLabel: {
    ...Typography.caption1Medium,
    color: Gray[500],
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.divider,
  },
  sectionHeading: {
    ...Typography.body1Semibold,
    color: C.text,
  },
  sectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionCaption: {
    ...Typography.caption1Medium,
    color: Gray[600],
  },
})
