/**
 * @title Multi-line input
 * @description Enter multiple lines and watch the character count update.
 */
import { useState } from 'react'
import { Input, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Multiline() {
  const [value, setValue] = useState('第一行内容')

  return (
    <View style={{ gap: 8 }}>
      <Input
        accessibilityLabel="多行备注"
        className="min-h-tsuki-input py-2"
        multiline
        numberOfLines={4}
        placeholder="请输入备注"
        textAlignVertical="top"
        value={value}
        onChangeText={setValue}
      />
      <Text className="text-tsuki-muted">字符数：{value.length}</Text>
    </View>
  )
}
