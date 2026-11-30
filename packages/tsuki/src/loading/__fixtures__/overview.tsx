import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Types from './examples/types'
import Sizes from './examples/sizes'
import Vertical from './examples/vertical'
import Colors from './examples/colors'
import Theme from './examples/theme'
import Motion from './examples/motion'

export default function LoadingOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <Types />
      <Sizes />
      <Vertical />
      <Colors />
      <Theme />
      <Motion />
    </ScrollView>
  )
}
