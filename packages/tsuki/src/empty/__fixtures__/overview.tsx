import { ScrollView } from 'react-native'
import Actions from './examples/actions'
import CustomContent from './examples/custom-content'
import Presets from './examples/presets'
import SemanticStyles from './examples/semantic-styles'

export default function EmptyOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Presets />
      <CustomContent />
      <Actions />
      <SemanticStyles />
    </ScrollView>
  )
}
