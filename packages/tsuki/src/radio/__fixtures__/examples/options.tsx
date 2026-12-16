/**
 * @title 选项数据
 * @description 根据选项数组生成单选项。
 */
import { useState } from 'react'
import { RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

const options = [
  { value: 'email', label: '邮件通知' },
  { value: 'push', label: '推送通知' },
  { value: 'none', label: '不接收提醒', disabled: true },
]

export default function Options() {
  const [value, setValue] = useState<RadioValue>('email')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup options={options} value={value} onChange={setValue} />
      <Text>提醒方式：{value === 'email' ? '邮件通知' : '推送通知'}</Text>
    </Space>
  )
}
