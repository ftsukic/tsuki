/**
 * @title Button variant
 * @description Shows radio choices as an equal width row of buttons.
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function ButtonVariant() {
  const [value, setValue] = useState<RadioValue>('monthly')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup
        value={value}
        onChange={setValue}
        direction="horizontal"
        variant="button"
        buttonVariant="outlined"
        buttonLayout="equal"
        buttonColumns={3}
      >
        <Radio value="monthly">Monthly</Radio>
        <Radio value="yearly">Yearly</Radio>
        <Radio value="lifetime">Lifetime</Radio>
      </RadioGroup>
      <Text>Plan: {String(value)}</Text>
    </Space>
  )
}
