import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Description from './examples/description'
import States from './examples/states'
import Cancel from './examples/cancel'
import CustomContent from './examples/custom-content'
import Imperative from './examples/imperative'
import Theme from './examples/theme'

export default function ActionSheetOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Description />
      <States />
      <Cancel />
      <CustomContent />
      <Imperative />
      <Theme />
    </ScrollView>
  )
}
