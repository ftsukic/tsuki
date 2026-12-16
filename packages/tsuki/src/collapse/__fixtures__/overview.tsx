import { ScrollView } from 'react-native'
import Accordion from './examples/accordion'
import Basic from './examples/basic'
import Custom from './examples/custom'
import Disabled from './examples/disabled'

export default function CollapseOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Accordion />
      <Disabled />
      <Custom />
    </ScrollView>
  )
}
