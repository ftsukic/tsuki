import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Variants from './examples/variants'
import SizesAndShapes from './examples/sizes-and-shapes'
import Interaction from './examples/interaction'
import SemanticStyles from './examples/semantic-styles'

export default function TagOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Variants />
      <SizesAndShapes />
      <Interaction />
      <SemanticStyles />
    </ScrollView>
  )
}
