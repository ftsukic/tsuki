import { ScrollView } from 'react-native'
import Modes from './examples/modes'
import PopupExample from './examples/popup'

export default function DatePickerOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 20, padding: 16 }}>
      <Modes />
      <PopupExample />
    </ScrollView>
  )
}
