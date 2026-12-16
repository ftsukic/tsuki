/**
 * @title 校验与反馈
 * @description 在分组卡片中展示错误和警告状态，以及对齐的辅助说明。
 */
import { useState } from 'react'
import { Field, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Validation() {
  const [email, setEmail] = useState('not-an-email')
  const isValidEmail = email.includes('@')
  return (
    <View style={{ gap: 8 }}>
      <Surface
        className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
        bordered={false}
        padding={0}
      >
        <Field
          label="邮箱"
          required
          clearable
          value={email}
          onChangeText={setEmail}
          placeholder="请输入邮箱地址"
          error={isValidEmail ? undefined : '请输入有效的邮箱地址。'}
          help="我们不会分享你的邮箱地址。"
        />
        <Field
          label="手机号"
          status="warning"
          defaultValue="123"
          help="这个手机号看起来不太正确。"
        />
        <Field label="城市" placeholder="请输入城市" help="用于估算配送时间。" bordered={false} />
      </Surface>
      <Text className="text-tsuki-muted">邮箱状态：{isValidEmail ? '有效' : '无效'}</Text>
    </View>
  )
}
