import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Custom from './examples/custom'
import Group from './examples/group'
import LeftRight from './examples/left-right'

export default function SwipeCellOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <LeftRight />
      <Group />
      <Custom />
    </ScrollView>
  )
}
