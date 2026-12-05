import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

/**
 * @title Basic tabs
 * @description Select a tab and render the content from its TabPane.
 */
export default function BasicTabsExample() {
  return (
    <View style={{ gap: 12 }}>
      <Tabs defaultValue="overview">
        <TabPane value="overview" label="Overview">
          <Text>Overview content</Text>
        </TabPane>
        <TabPane value="details" label="Details">
          <Text>Details content</Text>
        </TabPane>
      </Tabs>
    </View>
  )
}
