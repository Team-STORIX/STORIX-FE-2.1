import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { C, Gray, Typography } from '../../../theme'
import {
  READING_THREAD_EPISODE_MAX,
  READING_THREAD_EPISODE_MIN,
} from '../api/readingThread.api'
import { clampEpisode, sanitizeEpisodeInput } from '../lib/readingThread'

type Props = {
  value: number
  onChange: (next: number) => void
}

/**
 * "− 148화 +" on the write screen. The number is a text field, so tapping it
 * brings up the number pad for direct input (Figma 11898:56554).
 */
export function EpisodeStepper({ value, onChange }: Props) {
  const [draft, setDraft] = useState(String(value))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(String(value))
  }, [focused, value])

  const commit = () => {
    setFocused(false)
    if (!draft) {
      setDraft(String(value))
      return
    }
    onChange(clampEpisode(Number(draft)))
  }

  const canDecrease = value > READING_THREAD_EPISODE_MIN
  const canIncrease = value < READING_THREAD_EPISODE_MAX

  return (
    <View style={styles.box}>
      <Pressable
        style={({ pressed }) => [styles.step, pressed && styles.pressed]}
        onPress={() => onChange(clampEpisode(value - 1))}
        disabled={!canDecrease}
        accessibilityRole="button"
        accessibilityLabel="이전 회차"
      >
        <Text style={[styles.stepText, !canDecrease && styles.stepDisabled]}>−</Text>
      </Pressable>

      <View style={styles.valueCell}>
        <TextInput
          value={draft}
          onChangeText={(next) => {
            const sanitized = sanitizeEpisodeInput(next)
            setDraft(sanitized)
            if (sanitized) onChange(clampEpisode(Number(sanitized)))
          }}
          onFocus={() => setFocused(true)}
          onBlur={commit}
          onSubmitEditing={commit}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={5}
          selectTextOnFocus
          style={styles.valueInput}
          accessibilityLabel="회차"
        />
        <Text style={styles.valueSuffix}>화</Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.step, pressed && styles.pressed]}
        onPress={() => onChange(clampEpisode(value + 1))}
        disabled={!canIncrease}
        accessibilityRole="button"
        accessibilityLabel="다음 회차"
      >
        <Text style={[styles.stepText, !canIncrease && styles.stepDisabled]}>+</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'stretch',
    alignSelf: 'flex-start',
    height: 32,
    borderWidth: 1,
    borderColor: Gray[200],
    borderRadius: 4,
    backgroundColor: C.card,
  },
  step: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    ...Typography.body1Medium,
    color: C.text,
  },
  stepDisabled: {
    color: Gray[300],
  },
  valueCell: {
    minWidth: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Gray[200],
  },
  valueInput: {
    ...Typography.body2Medium,
    color: C.primary,
    padding: 0,
    minWidth: 8,
    textAlign: 'right',
  },
  valueSuffix: {
    ...Typography.body2Medium,
    color: C.primary,
  },
  pressed: {
    opacity: 0.6,
  },
})
