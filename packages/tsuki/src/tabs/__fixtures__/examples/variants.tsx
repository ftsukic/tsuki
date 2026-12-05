import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

/**
 * @title Visual variants
 * @description Compare the line, card, and capsule tab styles.
 */
export default function TabsVariantsExample() {
  return (
    <View style={{ gap: 16 }}>
      <Tabs defaultValue="one" type="line">
        <TabPane value="one" label="Line">
          <Text>Line variant</Text>
        </TabPane>
        <TabPane value="two" label="Second" />
      </Tabs>
      <Tabs defaultValue="one" type="card">
        <TabPane value="one" label="Card">
          <Text>Card variant</Text>
        </TabPane>
        <TabPane value="two" label="Second" />
      </Tabs>
      <Tabs defaultValue="one" type="capsule">
        <TabPane value="one" label="Capsule">
          <Text>Capsule variant</Text>
        </TabPane>
        <TabPane value="two" label="Second" />
      </Tabs>
    </View>
  )
}
