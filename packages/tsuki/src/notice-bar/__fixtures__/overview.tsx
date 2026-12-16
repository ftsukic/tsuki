import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Closable from './examples/closable'
import Custom from './examples/custom'
import Scrollable from './examples/scrollable'
import Tones from './examples/tones'

export default function NoticeBarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Tones />
      <Scrollable />
      <Closable />
      <Custom />
    </ScrollView>
  )
}
