/**
 * @title Radio group
 * @description Coordinates a single selected value across radio children.
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function Group() {
  const [value, setValue] = useState<RadioValue>('system')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup value={value} onChange={setValue}>
        <Radio value="system">System default</Radio>
        <Radio value="light">Light</Radio>
        <Radio value="dark">Dark</Radio>
      </RadioGroup>
      <Text>Selected: {String(value)}</Text>
    </Space>
  )
}
