import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Custom from './examples/custom'
import ImageExample from './examples/image'
import Layout from './examples/layout'
import Multiline from './examples/multiline'
import Scrollable from './examples/scrollable'

export default function WatermarkOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Multiline />
      <Scrollable />
      <ImageExample />
      <Layout />
      <Custom />
    </ScrollView>
  )
}
