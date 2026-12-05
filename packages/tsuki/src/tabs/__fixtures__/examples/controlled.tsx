import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

/**
 * @title Controlled tabs
 * @description Keep the active tab value in parent state.
 */
export default function ControlledTabsExample() {
  const [value, setValue] = useState<string | number>('unread')

  return (
    <View style={{ gap: 12 }}>
      <Tabs value={value} onChange={setValue}>
        <TabPane value="unread" label="Unread">
          <Text>Unread messages</Text>
        </TabPane>
        <TabPane value="all" label="All">
          <Text>All messages</Text>
        </TabPane>
      </Tabs>
      <Text>Selected: {value}</Text>
    </View>
  )
}
