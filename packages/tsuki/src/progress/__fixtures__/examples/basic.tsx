/**
 * @title 基础线性进度
 * @description 展示默认横向进度条，并通过按钮调整百分比。
 */
import { useState } from 'react'
import { Button, Progress } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [percentage, setPercentage] = useState(60)
  return (
    <View style={{ gap: 12 }}>
      <Progress percentage={percentage} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          size="small"
          variant="secondary"
          onPress={() => setPercentage((value) => Math.max(0, value - 10))}
        >
          -10
        </Button>
        <Button
          size="small"
          variant="secondary"
          onPress={() => setPercentage((value) => Math.min(100, value + 10))}
        >
          +10
        </Button>
      </View>
    </View>
  )
}
