/**
 * @title Disabled states
 * @description Disables one radio option or the complete group.
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function Disabled() {
  const [value, setValue] = useState<RadioValue>('standard')

  return (
    <Space direction="vertical" gap={16}>
      <RadioGroup value={value} onChange={setValue}>
        <Radio value="standard">Standard</Radio>
        <Radio value="express" disabled>
          Express unavailable
        </Radio>
      </RadioGroup>
      <RadioGroup defaultValue="locked" disabled>
        <Radio value="locked">All choices disabled</Radio>
        <Radio value="other">Another choice</Radio>
      </RadioGroup>
      <Text>Shipping: {String(value)}</Text>
    </Space>
  )
}
