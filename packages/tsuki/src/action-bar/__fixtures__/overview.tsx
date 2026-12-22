import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Custom from './examples/custom'

export default function ActionBarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Custom />
    </ScrollView>
  )
}
