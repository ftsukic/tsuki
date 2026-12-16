import { ScrollView } from 'react-native'
import Autoplay from './examples/autoplay'
import Basic from './examples/basic'
import CustomIndicator from './examples/custom-indicator'
import Vertical from './examples/vertical'

export default function SwipeOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Autoplay />
      <Vertical />
      <CustomIndicator />
    </ScrollView>
  )
}
