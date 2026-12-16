import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Columns from './examples/columns'
import Custom from './examples/custom'
import Gutter from './examples/gutter'
import Square from './examples/square'

export default function GridOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <Columns />
      <Gutter />
      <Square />
      <Custom />
    </ScrollView>
  )
}
