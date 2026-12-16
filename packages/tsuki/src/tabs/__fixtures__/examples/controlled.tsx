import { TabPane, Tabs, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

/**
 * @title 受控标签页
 * @description 在父级状态中管理当前标签页。
 */
export default function ControlledTabsExample() {
  const [value, setValue] = useState<string | number>('unread')

  return (
    <View style={{ gap: 12 }}>
      <Tabs value={value} onChange={setValue}>
        <TabPane value="unread" label="未读">
          <Text>未读消息</Text>
        </TabPane>
        <TabPane value="all" label="全部">
          <Text>全部消息</Text>
        </TabPane>
      </Tabs>
      <Text>当前选中：{value === 'unread' ? '未读' : '全部'}</Text>
    </View>
  )
}
