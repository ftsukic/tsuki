/**
 * @title 停靠与收起
 * @description 气泡停靠后向外拖动即可收起；点击露出的边缘可展开。
 */
import { useState } from 'react'
import { FloatingBubble, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Collapse() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <View style={{ flex: 1, minHeight: 180 }}>
      <Text>{collapsed ? '点击边缘展开' : '停靠后向外拖动以收起'}</Text>
      <FloatingBubble
        testID="collapsible-floating-bubble"
        collapsible
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        accessibilityLabel="反馈"
      >
        <Text style={{ color: '#fff' }}>i</Text>
      </FloatingBubble>
    </View>
  )
}
