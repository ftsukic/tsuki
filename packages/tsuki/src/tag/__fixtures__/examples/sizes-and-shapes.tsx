/**
 * @title Sizes and shapes
 * @description Compares the three sizes and square, round, and fillet shapes.
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SizesAndShapes() {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Tag size="small">Small</Tag>
        <Tag size="medium">Medium</Tag>
        <Tag size="large">Large</Tag>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Tag shape="square">Square</Tag>
        <Tag shape="fillet">Fillet</Tag>
        <Tag shape="round">Round</Tag>
      </View>
    </View>
  )
}
