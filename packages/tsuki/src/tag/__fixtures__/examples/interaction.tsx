/**
 * @title 交互
 * @description 点击标签更新计数，并移除可关闭的标签。
 */
import { Tag } from '@ftsukic/tsuki'
import { useState } from 'react'
import { Text, View } from 'react-native'

export default function Interaction() {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)

  return (
    <View style={{ alignItems: 'flex-start', gap: 8 }}>
      <Tag onPress={() => setCount((value) => value + 1)}>已点击 {count} 次</Tag>
      {visible ? (
        <Tag closable onClose={() => setVisible(false)}>
          移除我
        </Tag>
      ) : (
        <Text>已移除</Text>
      )}
      <Tag closable disabled onClose={() => setVisible(false)}>
        已禁用
      </Tag>
    </View>
  )
}
