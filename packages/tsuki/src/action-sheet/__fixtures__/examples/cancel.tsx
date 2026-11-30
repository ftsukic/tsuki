/**
 * @title Cancel and dismissal
 * @description Provides a separate cancel row and allows dismissing from the mask.
 */
import { ActionSheet, Button } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Cancel() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Open cancellable sheet
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Choose a destination"
        cancelText="Keep editing"
        actions={[{ name: 'Move to archive' }, { name: 'Move to trash' }]}
        closeOnPressOverlay
      />
    </>
  )
}
