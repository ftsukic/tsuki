/**
 * @title Controlled position
 * @description Store only the settled offset reported after drag and edge snapping.
 */
import { useState } from 'react'
import { FloatingBubble, Text } from '@ftsukic/tsuki'
import type { FloatingBubbleOffset } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Controlled() {
  const [offset, setOffset] = useState<FloatingBubbleOffset>({ x: 32, y: 48 })
  return (
    <View style={{ flex: 1, minHeight: 180 }}>
      <Text>
        Settled at {Math.round(offset.x)}, {Math.round(offset.y)}
      </Text>
      <FloatingBubble
        testID="controlled-floating-bubble"
        offset={offset}
        magnetic="none"
        gap={{ top: 16, right: 16, bottom: 16, left: 16 }}
        onOffsetChange={setOffset}
      >
        <Text style={{ color: '#fff' }}>+</Text>
      </FloatingBubble>
    </View>
  )
}
