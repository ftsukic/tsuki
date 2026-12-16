/**
 * @title 可关闭与可点击
 * @description 展示可点击通知、关闭操作和可见状态回调。
 */
import { useState } from 'react'
import { Button, NoticeBar, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Closable() {
  const [visible, setVisible] = useState(true)
  const [pressCount, setPressCount] = useState(0)
  const [closeCount, setCloseCount] = useState(0)
  return (
    <View style={{ gap: 12 }}>
      {visible ? (
        <NoticeBar
          closable
          visible={visible}
          onVisibleChange={setVisible}
          onClose={() => setCloseCount((count) => count + 1)}
          onPress={() => setPressCount((count) => count + 1)}
          text="点击此通知，或使用关闭按钮。"
        />
      ) : (
        <Button size="small" onPress={() => setVisible(true)}>
          再次显示通知
        </Button>
      )}
      <Text className="text-tsuki-muted">
        已点击 {pressCount} 次 · 已关闭 {closeCount} 次
      </Text>
    </View>
  )
}
