import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Custom from './examples/custom'
import Imperative from './examples/imperative'
import Types from './examples/types'

export default function NotifyOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Types />
      <Custom />
      <Imperative />
    </ScrollView>
  )
}
