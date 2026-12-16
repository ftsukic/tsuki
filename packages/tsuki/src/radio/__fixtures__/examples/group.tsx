/**
 * @title 单选框分组
 * @description 管理多个单选框子项中的唯一选中值。
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function Group() {
  const [value, setValue] = useState<RadioValue>('system')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup value={value} onChange={setValue}>
        <Radio value="system">跟随系统</Radio>
        <Radio value="light">浅色</Radio>
        <Radio value="dark">深色</Radio>
      </RadioGroup>
      <Text>当前选择：{value === 'system' ? '跟随系统' : value === 'light' ? '浅色' : '深色'}</Text>
    </Space>
  )
}
