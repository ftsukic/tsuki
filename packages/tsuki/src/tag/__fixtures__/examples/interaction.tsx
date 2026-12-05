/**
 * @title Interaction
 * @description Tap tags to update a count and remove a closable tag.
 */
import { Tag } from '@ftsukic/tsuki'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Interaction() {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)

  return (
    <View style={{ alignItems: 'flex-start', gap: 8 }}>
      <Tag onPress={() => setCount((value) => value + 1)}>Pressed {count} times</Tag>
      {visible ? (
        <Tag closable onClose={() => setVisible(false)}>
          Remove me
        </Tag>
      ) : (
        <Text>Removed</Text>
      )}
      <Tag closable disabled onClose={() => setVisible(false)}>
        Disabled
      </Tag>
    </View>
  )
}
