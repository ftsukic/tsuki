/**
 * @title 基础面板
 * @description 打开底部面板，并通过面板内的操作将其关闭。
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Button, Popup, Text } from '@ftsukic/tsuki'

export default function BasicPopup() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开面板</Button>
      <Popup position="bottom" visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">个人资料</Text>
          <Text>面板退出过渡期间，其内容仍保持挂载。</Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </>
  )
}
