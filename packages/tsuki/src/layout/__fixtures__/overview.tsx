import { ScrollView } from 'react-native'
import Alignment from './examples/alignment'
import Basic from './examples/basic'
import Gutter from './examples/gutter'
import Offset from './examples/offset'

export default function LayoutOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Gutter />
      <Offset />
      <Alignment />
    </ScrollView>
  )
}
