/**
 * @title Group
 * @description Coordinates selected values across checkbox children.
 */
import { useState } from 'react'
import { Checkbox, CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxValue } from '@ftsukic/tsuki'

export default function Group() {
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup direction="horizontal" value={value} onChange={setValue}>
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="push">Push</Checkbox>
        <Checkbox value="sms">SMS</Checkbox>
      </CheckboxGroup>
      <Text>Selected: {value.join(', ') || 'none'}</Text>
    </Space>
  )
}
