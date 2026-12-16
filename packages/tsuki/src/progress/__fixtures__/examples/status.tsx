/**
 * @title 语义状态
 * @description 展示普通、成功、警告和危险状态的进度颜色。
 */
import { Progress } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Status() {
  return (
    <View style={{ gap: 14 }}>
      <Progress percentage={36} status="normal" />
      <Progress percentage={58} status="success" />
      <Progress percentage={74} status="warning" />
      <Progress percentage={92} status="danger" />
    </View>
  )
}
