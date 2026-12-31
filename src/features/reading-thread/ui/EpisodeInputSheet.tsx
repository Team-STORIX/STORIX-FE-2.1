import { useEffect, useState } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { C, Gray, Magenta, Radius, Typography } from '../../../theme'
import { clampEpisode, sanitizeEpisodeInput } from '../lib/readingThread'

type Props = {
  visible: boolean
  initialEpisode?: number
  onClose: () => void
  onSubmit: (episode: number) => void
}

/** "회차 입력하기" sheet opened from the composer's episode chip (Figma 11898:62183). */
export function EpisodeInputSheet({ visible, initialEpisode, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets()
  const [value, setValue] = useState('')

  useEffect(() => {
    if (visible) setValue('')
  }, [visible])

  const canSubmit = value.length > 0
  const submit = () => {
    if (!canSubmit) return
    onSubmit(clampEpisode(Number(value)))
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="닫기" />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerSide} />
            <Text style={styles.title}>회차 입력하기</Text>
            <Pressable
              style={styles.headerSide}
              onPress={submit}
              disabled={!canSubmit}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="완료"
            >
              <Text style={[styles.done, canSubmit && styles.doneActive]}>완료</Text>
            </Pressable>
          </View>

          <TextInput
            value={value}
            onChangeText={(next) => setValue(sanitizeEpisodeInput(next))}
            placeholder={initialEpisode ? `${initialEpisode}` : '회차를 입력하세요'}
            placeholderTextColor={Gray[400]}
            keyboardType="number-pad"
            returnKeyType="done"
            onSubmitEditing={submit}
            autoFocus
            maxLength={5}
            style={styles.input}
            accessibilityLabel="회차를 입력하세요"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(19, 17, 18, 0.6)',
  },
  sheet: {
    backgroundColor: Gray[50],
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Gray[300],
    marginTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  headerSide: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
  title: {
    ...Typography.body1Medium,
    color: C.text,
  },
  done: {
    ...Typography.body1Medium,
    color: Gray[500],
  },
  doneActive: {
    color: Magenta[500],
  },
  input: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Gray[400],
    backgroundColor: C.card,
    ...Typography.body2Medium,
    color: C.text,
  },
})
