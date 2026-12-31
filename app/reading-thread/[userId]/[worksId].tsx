import { useLocalSearchParams } from 'expo-router'
import { ReadingThreadDetailScreen } from '../../../src/features/reading-thread'

const toId = (raw?: string | string[]) => {
  const n = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isFinite(n) && n > 0 ? n : 0
}

export default function ReadingThreadDetailRoute() {
  const { userId, worksId } = useLocalSearchParams<{ userId: string; worksId: string }>()
  return <ReadingThreadDetailScreen userId={toId(userId)} worksId={toId(worksId)} />
}
