/**
 * @title Sizes and block layout
 * @description Compares small, medium, and large block controls.
 */
import { Segmented } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SizesAndBlock() {
  return (
    <View style={{ gap: 12 }}>
      <Segmented size="small" options={['Day', 'Week', 'Month']} />
      <Segmented block size="medium" options={['Day', 'Week', 'Month']} />
      <Segmented block size="large" options={['Day', 'Week', 'Month']} />
    </View>
  )
}
