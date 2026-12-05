import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Fallbacks from './examples/fallbacks'
import Group from './examples/group'

export default function AvatarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 20, padding: 16 }}>
      <Basic />
      <Fallbacks />
      <Group />
    </ScrollView>
  )
}
