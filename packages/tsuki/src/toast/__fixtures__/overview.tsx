import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Types from './examples/types'
import Positions from './examples/positions'
import Interaction from './examples/interaction'
import Imperative from './examples/imperative'

export default function ToastOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Types />
      <Positions />
      <Interaction />
      <Imperative />
    </ScrollView>
  )
}
