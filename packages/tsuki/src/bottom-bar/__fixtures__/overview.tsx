import { ScrollView } from 'react-native'
import Actions from './examples/actions'
import Basic from './examples/basic'
import Custom from './examples/custom'
import Navigation from './examples/navigation'

export default function BottomBarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Navigation />
      <Actions />
      <Custom />
    </ScrollView>
  )
}
