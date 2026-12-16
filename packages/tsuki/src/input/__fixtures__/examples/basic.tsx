/**
 * @title 原生输入行为
 * @description 使用继承的 TextInput 属性设置输入值、键盘和无障碍行为。
 */
import { Input } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function InputBasicExample() {
  const [email, setEmail] = useState('')

  return (
    <Input
      accessibilityLabel="邮箱地址"
      autoCapitalize="none"
      keyboardType="email-address"
      placeholder="请输入邮箱地址"
      value={email}
      onChangeText={setEmail}
    />
  )
}
