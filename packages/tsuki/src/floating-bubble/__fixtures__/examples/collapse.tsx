/**
 * @title Dock and collapse
 * @description Drag outward after docking to collapse the bubble; tap its visible edge to expand.
 */
import { useState } from 'react'
import { FloatingBubble, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Collapse() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <View style={{ flex: 1, minHeight: 180 }}>
      <Text>{collapsed ? 'Tap the edge to expand' : 'Dock, then drag outward to collapse'}</Text>
      <FloatingBubble
        testID="collapsible-floating-bubble"
        collapsible
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        accessibilityLabel="Feedback"
      >
        <Text style={{ color: '#fff' }}>i</Text>
      </FloatingBubble>
    </View>
  )
}
