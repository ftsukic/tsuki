/**
 * @title Colors
 * @description Customizes the indicator and label colors.
 */
import { Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Colors() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading color="#7c3aed" textColor="#4c1d95">
        Preparing
      </Loading>
      <Loading type="spinner" color="#0f766e" textColor="#115e59">
        Uploading
      </Loading>
    </View>
  )
}
