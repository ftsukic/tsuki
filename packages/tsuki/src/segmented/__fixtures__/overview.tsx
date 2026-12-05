import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import ObjectOptions from './examples/object-options'
import SizesAndBlock from './examples/sizes-and-block'

export default function SegmentedOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 20, padding: 16 }}>
      <Basic />
      <ObjectOptions />
      <SizesAndBlock />
    </ScrollView>
  )
}
