import { ScrollView } from 'react-native'
import Anchors from './examples/anchors'
import Basic from './examples/basic'
import Custom from './examples/custom'

export default function FloatingPanelOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Anchors />
      <Custom />
    </ScrollView>
  )
}
