import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Content from './examples/content'
import Appearance from './examples/appearance'
import Theme from './examples/theme'

export default function BadgeOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Content />
      <Appearance />
      <Theme />
    </ScrollView>
  )
}
