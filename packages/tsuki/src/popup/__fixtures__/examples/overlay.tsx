/**
 * @title 遮罩点击
 * @description 统计遮罩点击，并发起关闭请求而不重复触发显示状态回调。
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupOverlay() {
  const [visible, setVisible] = useState(false)
  const [pressCount, setPressCount] = useState(0)
  const [closeOnOverlay, setCloseOnOverlay] = useState(true)

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开面板</Button>
      <Text>遮罩点击次数：{pressCount}</Text>
      <Text>点击遮罩时关闭：{closeOnOverlay ? '是' : '否'}</Text>
      <Popup
        closeOnPressOverlay={closeOnOverlay}
        visible={visible}
        onVisibleChange={setVisible}
        onPressOverlay={() => setPressCount((count) => count + 1)}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">
            {closeOnOverlay ? '点击遮罩会关闭面板' : '点击遮罩时保持面板打开'}
          </Text>
          <Text>遮罩点击次数：{pressCount}</Text>
          <Button variant="outlined" onPress={() => setCloseOnOverlay((value) => !value)}>
            {closeOnOverlay ? '禁用点击遮罩关闭' : '启用点击遮罩关闭'}
          </Button>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </>
  )
}
