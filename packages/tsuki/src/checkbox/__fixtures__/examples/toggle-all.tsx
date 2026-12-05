/**
 * @title Toggle all
 * @description Uses the group ref to select, clear, and invert registered children.
 */
import { useRef, useState } from 'react'
import { Button, Checkbox, CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxGroupRef, CheckboxValue } from '@ftsukic/tsuki'

export default function ToggleAll() {
  const groupRef = useRef<CheckboxGroupRef>(null)
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup ref={groupRef} value={value} onChange={setValue}>
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="push">Push</Checkbox>
        <Checkbox value="sms" disabled>
          SMS
        </Checkbox>
      </CheckboxGroup>
      <Space gap={8}>
        <Button size="small" onPress={() => groupRef.current?.toggleAll(true)}>
          Select all
        </Button>
        <Button size="small" variant="outlined" onPress={() => groupRef.current?.toggleAll(false)}>
          Clear
        </Button>
        <Button size="small" variant="ghost" onPress={() => groupRef.current?.toggleAll()}>
          Invert
        </Button>
      </Space>
      <Text>Selected: {value.join(', ') || 'none'}</Text>
    </Space>
  )
}
