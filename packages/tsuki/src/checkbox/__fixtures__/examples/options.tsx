/**
 * @title Options
 * @description Builds a group from data while keeping one option disabled.
 */
import { useState } from 'react'
import { CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxOption, CheckboxValue } from '@ftsukic/tsuki'

const options: CheckboxOption[] = [
  { value: 'email', label: 'Email updates' },
  { value: 'push', label: 'Push updates' },
  { value: 'sms', label: 'SMS updates', disabled: true },
]

export default function Options() {
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup options={options} value={value} onChange={setValue} />
      <Text>Selected: {value.join(', ') || 'none'}</Text>
    </Space>
  )
}
