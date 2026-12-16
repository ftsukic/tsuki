/**
 * @title 圆角底部面板
 * @description 为底部面板应用 Popup 圆角令牌。
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function RoundedPopup() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开圆角面板</Button>
      <Popup position="bottom" round visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">圆角面板</Text>
          <Text>方向性圆角令牌用于调整顶部圆角。</Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </>
  )
}
