/**
 * @title 基础操作
 * @description 打开圆角底部操作面板并选择一项操作。
 */
import { ActionSheet, Button, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  const [lastAction, setLastAction] = useState('尚未选择')

  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button onPress={() => setVisible(true)}>选择操作</Button>
      <Text>最近选择：{lastAction}</Text>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="分享项目"
        actions={[
          {
            name: '复制链接',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
          {
            name: '发送给好友',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
          {
            name: '保存到文件',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
        ]}
      />
    </View>
  )
}
