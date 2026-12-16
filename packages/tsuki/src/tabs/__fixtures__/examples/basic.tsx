import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

/**
 * @title 基础标签页
 * @description 选择标签页，并显示对应 TabPane 的内容。
 */
export default function BasicTabsExample() {
  return (
    <View style={{ gap: 12 }}>
      <Tabs defaultValue="overview">
        <TabPane value="overview" label="概览">
          <Text>概览内容</Text>
        </TabPane>
        <TabPane value="details" label="详情">
          <Text>详情内容</Text>
        </TabPane>
      </Tabs>
    </View>
  )
}
