/**
 * @title 可交互内容
 * @description 菜单操作可正常交互，点击外部命中区域则关闭 Popover。
 */
import { Button, Popover, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function InteractivePopover() {
  const [message, setMessage] = useState('请选择一项操作')
  const [visible, setVisible] = useState(false)

  const choose = (nextMessage: string) => {
    setMessage(nextMessage)
    setVisible(false)
  }

  return (
    <View style={{ gap: 8 }}>
      <Text>{message}</Text>
      <Popover
        content={
          <View style={{ gap: 8 }}>
            <Button onPress={() => choose('已选择第一项操作')}>第一项操作</Button>
            <Button onPress={() => choose('已选择第二项操作')} variant="outlined">
              第二项操作
            </Button>
          </View>
        }
        placement="bottom-start"
        visible={visible}
        onVisibleChange={setVisible}
        asChild
      >
        <Button variant="outlined">打开操作菜单</Button>
      </Popover>
    </View>
  )
}
