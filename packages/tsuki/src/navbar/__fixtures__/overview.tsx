import { ScrollView } from 'react-native'
import Alignments from './examples/alignments'
import BackActions from './examples/back-actions'
import Basic from './examples/basic'
import Immersive from './examples/immersive'
import Theme from './examples/theme'

export default function NavbarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <Basic />
      <BackActions />
      <Alignments />
      <Immersive />
      <Theme />
    </ScrollView>
  )
}
