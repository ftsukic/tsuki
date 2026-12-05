/**
 * @title Inset
 * @description Compares a full-width surface with one using the themed horizontal inset.
 */
import { Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Inset() {
  return (
    <View style={{ gap: 12 }}>
      <Surface bordered>
        <Text>未启用 inset</Text>
      </Surface>
      <Surface bordered inset>
        <Text>启用主题水平缩进</Text>
      </Surface>
    </View>
  )
}
