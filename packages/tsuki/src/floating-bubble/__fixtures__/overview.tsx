import Basic from './examples/basic'
import Controlled from './examples/controlled'
import Collapse from './examples/collapse'
import { ScrollView } from 'react-native'

export default function FloatingBubbleOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, minHeight: 520, padding: 20 }}>
      <Basic />
      <Controlled />
      <Collapse />
    </ScrollView>
  )
}
