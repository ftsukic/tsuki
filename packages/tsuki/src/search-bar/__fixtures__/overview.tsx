import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Controlled from './examples/controlled'
import ReadOnly from './examples/read-only'
import ShapeAndSlots from './examples/shape-and-slots'

export default function SearchBarOverview() {
  return (
    <ScrollView
      contentContainerStyle={{ gap: 16, padding: 16 }}
      keyboardShouldPersistTaps="handled"
    >
      <Basic />
      <Controlled />
      <ReadOnly />
      <ShapeAndSlots />
    </ScrollView>
  )
}
