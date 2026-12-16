/**
 * @title 进度文字与紧凑模式
 * @description 展示默认、自定义和隐藏的进度标签，以及不带文字的进度条。
 */
import { Progress, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Pivot() {
  return (
    <View style={{ gap: 14 }}>
      <Progress percentage={45} />
      <Progress percentage={80} pivotText="正在上传…" />
      <Progress
        percentage={65}
        pivotText={<Text className="font-semibold text-tsuki-primary">65 / 100</Text>}
      />
      <Progress percentage={30} showPivot={false} />
      <Progress percentage={100} showPivot={false} status="success" />
    </View>
  )
}
