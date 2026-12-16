/**
 * @title 选项数据
 * @description 根据数据生成选项组，并将其中一项设为禁用。
 */
import { useState } from 'react'
import { CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxOption, CheckboxValue } from '@ftsukic/tsuki'

const options: CheckboxOption[] = [
  { value: 'email', label: '邮件通知' },
  { value: 'push', label: '推送通知' },
  { value: 'sms', label: '短信通知', disabled: true },
]

export default function Options() {
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup options={options} value={value} onChange={setValue} />
      <Text>
        已选：
        {value
          .map((item) =>
            item === 'email' ? '邮件通知' : item === 'push' ? '推送通知' : '短信通知',
          )
          .join('、') || '无'}
      </Text>
    </Space>
  )
}
