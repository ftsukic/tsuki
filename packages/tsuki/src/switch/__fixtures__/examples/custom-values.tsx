/**
 * @title Custom values
 * @description Maps the two switch states to application strings.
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
      <Text>{value}</Text>
    </Space>
  )
}
