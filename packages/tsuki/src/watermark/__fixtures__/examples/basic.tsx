/**
 * @title 基础文字水印
 * @description 在可交互内容后方重复显示文字水印，按钮仍可点击。
 */
import { useState } from 'react'
import { Button, Text, Watermark } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [count, setCount] = useState(0)
  return (
    <Watermark
      content="Tsuki Design"
      classNames={{
        root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
      }}
      style={{ minHeight: 180, justifyContent: 'center' }}
    >
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Text>点击次数：{count}</Text>
        <Button onPress={() => setCount((value) => value + 1)}>点击水印区域</Button>
      </View>
    </Watermark>
  )
}
