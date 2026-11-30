/**
 * @title Action states
 * @description Shows disabled, loading, custom color, and destructive actions.
 */
import { ActionSheet, Button } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function States() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Show action states
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Upload status"
        actions={[
          { name: 'Upload complete', color: '#15803d' },
          { name: 'Uploading', loading: true },
          { name: 'Unavailable action', disabled: true },
          { name: 'Delete local copy', destructive: true },
        ]}
      />
    </>
  )
}
