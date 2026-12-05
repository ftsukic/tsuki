/**
 * @title Sizes and shapes
 * @description Compare the five named sizes, a numeric size, and circle or square shapes.
 */
import { Avatar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar size="ultraSmall" text="A" />
      <Avatar size="small" text="B" />
      <Avatar size="medium" text="C" />
      <Avatar size="large" text="D" />
      <Avatar size="huge" text="E" />
      <Avatar size={48} shape="square" text="48" background="#dbeafe" color="#1d4ed8" />
    </View>
  )
}
