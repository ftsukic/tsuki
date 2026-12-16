/**
 * @title 操作状态
 * @description 展示禁用、加载、自定义颜色和危险操作。
 */
import { ActionSheet, Button, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function States() {
  const [visible, setVisible] = useState(false)
  const [lastAction, setLastAction] = useState('尚未选择')
  const { semantic } = useTsukiTheme()

  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        显示操作状态
      </Button>
      <Text>最近选择：{lastAction}</Text>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="上传状态"
        actions={[
          {
            name: '上传完成',
            color: semantic.colorSuccess,
            onPress: (action) => setLastAction(String(action.name)),
          },
          { name: '正在上传', loading: true },
          { name: '暂不可用', disabled: true },
          {
            name: '删除本地副本',
            destructive: true,
            onPress: (action) => setLastAction(String(action.name)),
          },
        ]}
      />
    </View>
  )
}
