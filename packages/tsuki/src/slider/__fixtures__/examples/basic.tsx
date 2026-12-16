/**
 * @title 基础滑块
 * @description 展示受控与非受控值，以及实时变更和完成后的回调。
 */
import { useState } from 'react'
import { Slider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [value, setValue] = useState(30)
  const [completed, setCompleted] = useState(30)
  return (
    <View style={{ gap: 12 }}>
      <Text>
        当前值 {value} · 完成值 {completed}
      </Text>
      <Slider
        accessibilityLabel="音量"
        value={value}
        onChange={setValue}
        onChangeComplete={setCompleted}
      />
      <Slider accessibilityLabel="非受控滑块" defaultValue={50} />
    </View>
  )
}
