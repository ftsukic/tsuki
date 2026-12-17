/**
 * @title 基础可拖动气泡
 * @description 拖动气泡以调整位置；松开后会吸附到最近的水平边缘。
 */
import { useState } from 'react'
import { FloatingBubble, Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { LayoutChangeEvent } from 'react-native'
import { View } from 'react-native'

export default function Basic() {
  const [message, setMessage] = useState('拖动气泡或点击气泡')
  const [stageSize, setStageSize] = useState({ width: 320, height: 220 })
  const { semantic } = useTsukiTheme()
  const handleStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setStageSize({ width, height })
  }

  return (
    <View style={{ gap: 8 }}>
      <Text>{message}</Text>
      <View
        onLayout={handleStageLayout}
        style={{
          height: 220,
          position: 'relative',
          borderWidth: 1,
          borderColor: semantic.colorBorder,
          borderRadius: 12,
          backgroundColor: semantic.colorSurface,
        }}
      >
        <FloatingBubble
          testID="basic-floating-bubble"
          containerSize={stageSize}
          accessibilityLabel="显示反馈"
          onPress={() => setMessage('已点击气泡')}
        >
          <Text style={{ color: '#fff' }}>?</Text>
        </FloatingBubble>
      </View>
    </View>
  )
}
