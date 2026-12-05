import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Controlled from './examples/controlled'
import Disabled from './examples/disabled'
import ItemMode from './examples/item-mode'
import Scrollable from './examples/scrollable'
import Theme from './examples/theme'
import Variants from './examples/variants'

export default function TabsOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Variants />
      <ItemMode />
      <Controlled />
      <Scrollable />
      <Disabled />
      <Theme />
    </ScrollView>
  )
}
