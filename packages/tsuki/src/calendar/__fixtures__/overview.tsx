import { ScrollView } from 'react-native'
import Collapsible from './examples/collapsible'
import Month from './examples/month'
import Week from './examples/week'

export default function CalendarOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 20, padding: 16 }}>
      <Month />
      <Week />
      <Collapsible />
    </ScrollView>
  )
}
