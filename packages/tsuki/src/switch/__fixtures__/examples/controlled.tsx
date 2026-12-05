/**
 * @title Controlled
 * @description Updates the parent value and mirrors it beside the switch.
 */
import { useState } from 'react'
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function Controlled() {
  const [enabled, setEnabled] = useState(true)

  return (
    <Space direction="vertical" gap={12}>
      <Switch value={enabled} onChange={setEnabled} accessibilityLabel="Controlled switch" />
      <Text>Current value: {String(enabled)}</Text>
    </Space>
  )
}
