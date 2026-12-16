/**
 * @title 基础表单项
 * @description 在分组卡片中展示受控和非受控输入项。
 */
import { useState } from 'react'
import { Field, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [username, setUsername] = useState('tsuki')
  return (
    <View style={{ gap: 8 }}>
      <Surface
        className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
        bordered={false}
        padding={0}
      >
        <Field
          label="用户名"
          required
          clearable
          value={username}
          onChangeText={setUsername}
          placeholder="请输入用户名"
        />
        <Field label="昵称" defaultValue="访客" placeholder="请输入昵称（选填）" bordered={false} />
      </Surface>
      <Text className="text-tsuki-muted">当前用户名：{username || '未填写'}</Text>
    </View>
  )
}
