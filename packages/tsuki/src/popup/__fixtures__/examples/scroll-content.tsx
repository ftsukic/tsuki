/**
 * @title 长内容滚动
 * @description 将较高的面板限制在 Host 范围内，并支持纵向滚动内容。
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupScrollContent() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开长内容面板</Button>
      <Popup position="bottom" scrollable visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">可滚动历史记录</Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
          {Array.from({ length: 28 }, (_, index) => (
            <Text key={index} className="border-b border-tsuki-border py-3">
              滚动条目 {index + 1}
            </Text>
          ))}
        </View>
      </Popup>
    </>
  )
}
