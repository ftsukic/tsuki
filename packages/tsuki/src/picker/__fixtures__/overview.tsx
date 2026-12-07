import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Controlled from './examples/controlled'

export default function PickerOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 20, padding: 16 }}>
      <Basic />
      <Controlled />
    </ScrollView>
  )
}
