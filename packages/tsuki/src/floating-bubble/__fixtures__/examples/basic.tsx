/**
 * @title Basic draggable bubble
 * @description Drag to reposition the bubble; it snaps to the nearest horizontal edge.
 */
import { useState } from 'react'
import { FloatingBubble, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [message, setMessage] = useState('Drag the bubble or tap it')
  return (
    <View style={{ flex: 1, minHeight: 180 }}>
      <Text>{message}</Text>
      <FloatingBubble
        testID="basic-floating-bubble"
        accessibilityLabel="Show feedback"
        onPress={() => setMessage('Bubble pressed')}
      >
        <Text style={{ color: '#fff' }}>?</Text>
      </FloatingBubble>
    </View>
  )
}
