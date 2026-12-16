/**
 * @title 步长与刻度
 * @description 展示离散步长、自定义刻度标签、反向滑动和无填充轨道。
 */
import { useState } from 'react'
import { Slider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function StepMarks() {
  const [value, setValue] = useState(2)
  const [reversed, setReversed] = useState(4)
  return (
    <View style={{ gap: 20 }}>
      <Text>等级：{value}</Text>
      <Slider
        accessibilityLabel="等级"
        min={0}
        max={6}
        step={1}
        value={value}
        onChange={setValue}
        included={false}
        marks={{ 0: '低', 3: '中', 6: '高' }}
      />
      <Text>反向滑块：{reversed}</Text>
      <Slider
        accessibilityLabel="反向滑块"
        min={0}
        max={8}
        step={2}
        reverse
        value={reversed}
        onChange={setReversed}
        marks={{ 0: '甲', 4: '乙', 8: '丙' }}
      />
    </View>
  )
}
