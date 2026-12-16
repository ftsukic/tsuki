import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

/**
 * @title 外观样式
 * @description 对比线条、卡片和胶囊形标签页样式。
 */
export default function TabsVariantsExample() {
  return (
    <View style={{ gap: 16 }}>
      <Tabs defaultValue="one" type="line">
        <TabPane value="one" label="线条">
          <Text>线条样式内容</Text>
        </TabPane>
        <TabPane value="two" label="第二项" />
      </Tabs>
      <Tabs defaultValue="one" type="card">
        <TabPane value="one" label="卡片">
          <Text>卡片样式内容</Text>
        </TabPane>
        <TabPane value="two" label="第二项" />
      </Tabs>
      <Tabs defaultValue="one" type="capsule">
        <TabPane value="one" label="胶囊">
          <Text>胶囊样式内容</Text>
        </TabPane>
        <TabPane value="two" label="第二项" />
      </Tabs>
    </View>
  )
}
