/**
 * @title 受控的自定义内容
 * @description 手动控制锚定到自定义触发器的 Portal 面板，并渲染任意内容。
 */
import { useState } from 'react'
import { Button, Dropdown, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function CustomContent() {
  const [visible, setVisible] = useState(false)
  return (
    <View style={{ gap: 8 }}>
      <Dropdown
        content={<Text className="p-4 text-tsuki-foreground">自定义面板内容</Text>}
        trigger="manual"
        visible={visible}
        onVisibleChange={setVisible}
        closeOnPressOutside
      >
        <Button onPress={() => setVisible((value) => !value)}>切换面板</Button>
      </Dropdown>
      <Text>{visible ? '面板已打开' : '面板已关闭'}</Text>
    </View>
  )
}
