/**
 * @title Before change
 * @description Confirms asynchronously while the caller owns the loading state.
 */
import { useState } from 'react'
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function BeforeChange() {
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(false)

  return (
    <Space direction="horizontal" gap={12}>
      <Switch
        value={enabled}
        loading={loading}
        accessibilityLabel="Confirm notifications"
        beforeChange={async () => {
          setLoading(true)
          await new Promise((resolve) => setTimeout(resolve, 450))
          setLoading(false)
          return true
        }}
        onChange={setEnabled}
      />
      <Text>{enabled ? 'Notifications enabled' : 'Notifications disabled'}</Text>
    </Space>
  )
}
