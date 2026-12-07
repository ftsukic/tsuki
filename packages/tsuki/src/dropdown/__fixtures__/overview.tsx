import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import CustomContent from './examples/custom-content'

export default function DropdownOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <CustomContent />
    </ScrollView>
  )
}
