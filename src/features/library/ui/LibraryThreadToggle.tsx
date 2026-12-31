import { Image } from 'expo-image'
import { Pressable, StyleSheet, Text } from 'react-native'
import { Gray, Typography } from '../../../theme'

const activeIcon = require('../../../../assets/icons/common/active.svg')
const deactiveIcon = require('../../../../assets/icons/common/deactive.svg')

type Props = {
  value: boolean
  onChange: (next: boolean) => void
}

/** "읽는 타래" filter: ON lists only works with a thread memo (plan 3-1). */
export function LibraryThreadToggle({ value, onChange }: Props) {
  return (
    <Pressable
      style={styles.row}
      onPress={() => onChange(!value)}
      hitSlop={6}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel="읽는 타래만 보기"
    >
      <Text style={styles.label}>읽는 타래</Text>
      <Image source={value ? activeIcon : deactiveIcon} style={styles.icon} contentFit="contain" />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  label: {
    ...Typography.body2Medium,
    color: Gray[500],
  },
  icon: {
    width: 33,
    height: 18,
  },
})
