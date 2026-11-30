/**
 * @title Custom content
 * @description Combines a custom content area with standard actions.
 */
import { ActionSheet, Button, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function CustomContent() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Open custom sheet
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Export options"
        actions={[{ name: 'Export as PDF' }]}
      >
        <Text className="text-center text-tsuki-muted">
          Your report contains 12 pages. Choose an action or cancel to return.
        </Text>
      </ActionSheet>
    </>
  )
}
