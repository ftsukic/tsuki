/**
 * @title 基础受控通知
 * @description 点击按钮显示顶部通知，并可通过点击、超时或向上滑动将其关闭。
 */
import { useState } from 'react'
import { Button, Notify, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  return (
    <View style={{ gap: 12 }}>
      <Button onPress={() => setVisible(true)}>显示通知</Button>
      <Text className="text-tsuki-muted">
        受控显示并使用默认超时时长；向上滑动通知即可将其关闭。
      </Text>
      <Notify visible={visible} onVisibleChange={setVisible} message="更改已保存。" />
    </View>
  )
}
