import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Circle from './examples/circle'
import Custom from './examples/custom'
import Pivot from './examples/pivot'
import Status from './examples/status'

export default function ProgressOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Circle />
      <Status />
      <Pivot />
      <Custom />
    </ScrollView>
  )
}
