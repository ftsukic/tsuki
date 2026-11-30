/**
 * @title Descriptions and destructive action
 * @description Shows secondary descriptions and the semantic danger color.
 */
import { ActionSheet, Button } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Description() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Manage account
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Account settings"
        description="Choose how this account should be handled."
        actions={[
          { name: 'Switch account', description: 'Keep this account on the device.' },
          {
            name: 'Remove account',
            description: 'This only removes local access.',
            destructive: true,
          },
        ]}
      />
    </>
  )
}
