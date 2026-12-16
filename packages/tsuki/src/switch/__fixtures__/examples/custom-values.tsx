/**
 * @title 自定义值
 * @description 将开关的两种状态映射为应用中的字符串。
 */
import { useState } from 'react'
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function CustomValues() {
  const [value, setValue] = useState<'enabled' | 'disabled'>('disabled')

  return (
    <Space align="center" gap={12}>
      <Switch<'enabled', 'disabled'>
        activeValue="enabled"
        inactiveValue="disabled"
        value={value}
        onChange={setValue}
      />
      <Text>{value === 'enabled' ? '已开启' : '已关闭'}</Text>
    </Space>
  )
}
