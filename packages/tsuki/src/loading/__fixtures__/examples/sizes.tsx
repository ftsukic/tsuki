/**
 * @title Sizes
 * @description Sets the indicator size in React Native layout points.
 */
import { Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Sizes() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading size={18} />
      <Loading size={28} />
      <Loading size={40} />
    </View>
  )
}
