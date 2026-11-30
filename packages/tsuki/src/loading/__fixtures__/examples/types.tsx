/**
 * @title Indicator types
 * @description Compares the circular arc and eight-segment spinner indicators.
 */
import { Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Types() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading type="circular">Circular</Loading>
      <Loading type="spinner">Spinner</Loading>
    </View>
  )
}
