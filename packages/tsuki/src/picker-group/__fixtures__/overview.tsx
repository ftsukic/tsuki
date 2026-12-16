import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Controlled from './examples/controlled'
import NextStep from './examples/next-step'

export default function PickerGroupOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <NextStep />
      <Controlled />
    </ScrollView>
  )
}
