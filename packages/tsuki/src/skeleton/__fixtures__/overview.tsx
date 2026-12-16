import { ScrollView } from 'react-native'
import Avatar from './examples/avatar'
import Basic from './examples/basic'
import Custom from './examples/custom'
import Toggle from './examples/toggle'

export default function SkeletonOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Avatar />
      <Toggle />
      <Custom />
    </ScrollView>
  )
}
