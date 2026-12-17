/**
 * @title 受控位置
 * @description 仅保存拖动和边缘吸附完成后回传的偏移量。
 */
import { useState } from 'react'
import { FloatingBubble, Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { FloatingBubbleOffset } from '@ftsukic/tsuki'
import type { LayoutChangeEvent } from 'react-native'
import { View } from 'react-native'

export default function Controlled() {
  const [offset, setOffset] = useState<FloatingBubbleOffset>({ x: 32, y: 48 })
  const [stageSize, setStageSize] = useState({ width: 320, height: 220 })
  const { semantic } = useTsukiTheme()
  const handleStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setStageSize({ width, height })
  }

  return (
    <View style={{ gap: 8 }}>
      <Text>
        最终位置：{Math.round(offset.x)}, {Math.round(offset.y)}
      </Text>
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
          testID="controlled-floating-bubble"
          containerSize={stageSize}
          offset={offset}
          magnetic="none"
          gap={{ top: 16, right: 16, bottom: 16, left: 16 }}
          onOffsetChange={setOffset}
        >
          <Text style={{ color: '#fff' }}>+</Text>
        </FloatingBubble>
      </View>
    </View>
  )
}
