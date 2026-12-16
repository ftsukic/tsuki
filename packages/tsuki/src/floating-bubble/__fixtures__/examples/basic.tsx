/**
 * @title 基础可拖动气泡
 * @description 拖动气泡以调整位置；松开后会吸附到最近的水平边缘。
 */
import { useState } from 'react'
import { FloatingBubble, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [message, setMessage] = useState('拖动气泡或点击气泡')
  return (
    <View style={{ flex: 1, minHeight: 180 }}>
      <Text>{message}</Text>
      <FloatingBubble
        testID="basic-floating-bubble"
        accessibilityLabel="显示反馈"
        onPress={() => setMessage('已点击气泡')}
      >
        <Text style={{ color: '#fff' }}>?</Text>
      </FloatingBubble>
    </View>
  )
}
