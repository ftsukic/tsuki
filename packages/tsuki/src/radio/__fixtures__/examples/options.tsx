/**
 * @title Options
 * @description Builds radio choices from an options array.
 */
import { useState } from 'react'
import { RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

const options = [
  { value: 'email', label: 'Email' },
  { value: 'push', label: 'Push notification' },
  { value: 'none', label: 'No alerts', disabled: true },
]

export default function Options() {
  const [value, setValue] = useState<RadioValue>('email')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup options={options} value={value} onChange={setValue} />
      <Text>Alert method: {String(value)}</Text>
    </Space>
  )
}
