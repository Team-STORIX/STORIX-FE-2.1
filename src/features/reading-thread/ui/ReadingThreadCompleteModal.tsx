import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { C, Gray, Radius, Typography } from '../../../theme'

type Props = {
  visible: boolean
  /** 마치기: keep the memo and stop writing. */
  onFinish: () => void
  /** 리뷰 쓰러가기: the same works' review write screen. */
  onWriteReview: () => void
}

/** Shown after every successful memo create (plan 2-3, Figma 11909:57490). */
export function ReadingThreadCompleteModal({ visible, onFinish, onWriteReview }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onFinish}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.copy}>
            <Text style={styles.title}>읽는 타래를 남겼습니다</Text>
            <Text style={styles.body}>작품 전체에 대한 평가도 남겨보세요!</Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}
              onPress={onFinish}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>마치기</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}
              onPress={onWriteReview}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>리뷰 쓰러가기</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(19, 17, 18, 0.8)',
    paddingHorizontal: 44,
  },
  card: {
    width: '100%',
    maxWidth: 306,
    paddingTop: 28,
    paddingBottom: 16,
    paddingHorizontal: 14,
    borderRadius: Radius.sm,
    backgroundColor: C.card,
  },
  copy: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    ...Typography.heading3,
    color: Gray[900],
    textAlign: 'center',
  },
  body: {
    ...Typography.caption1Medium,
    color: Gray[500],
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 28,
  },
  button: {
    flex: 1,
    height: 49,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
  },
  secondary: {
    backgroundColor: Gray[100],
    borderWidth: 1,
    borderColor: Gray[200],
  },
  primary: {
    backgroundColor: Gray[900],
  },
  secondaryText: {
    ...Typography.body1Medium,
    color: Gray[700],
  },
  primaryText: {
    ...Typography.body1Medium,
    color: C.card,
  },
  pressed: {
    opacity: 0.8,
  },
})
