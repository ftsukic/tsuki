/**
 * @title 基础段落骨架屏
 * @description 展示标题占位条和默认段落行，最后一行更短。
 */
import { Skeleton } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ gap: 20 }}>
      <Skeleton title row={3} />
      <Skeleton row={2} rowWidth={['100%', '70%']} />
    </View>
  )
}
