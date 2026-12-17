/**
 * @title 停靠与收起
 * @description 气泡停靠后向外拖动即可收起；点击露出的边缘可展开。
 */
import { useState } from 'react'
import { FloatingBubble, Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { LayoutChangeEvent } from 'react-native'
import { View } from 'react-native'

export default function Collapse() {
  const [collapsed, setCollapsed] = useState(false)
  const [stageSize, setStageSize] = useState({ width: 320, height: 220 })
  const { semantic } = useTsukiTheme()
  const handleStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setStageSize({ width, height })
  }

  return (
    <View style={{ gap: 8 }}>
      <Text>{collapsed ? '点击边缘展开' : '停靠后向外拖动以收起'}</Text>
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
          testID="collapsible-floating-bubble"
          containerSize={stageSize}
          collapsible
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          accessibilityLabel="反馈"
        >
          <Text style={{ color: '#fff' }}>i</Text>
        </FloatingBubble>
      </View>
    </View>
  )
}
