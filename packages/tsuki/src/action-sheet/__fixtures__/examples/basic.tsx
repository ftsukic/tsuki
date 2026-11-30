/**
 * @title Basic actions
 * @description Opens a rounded bottom ActionSheet and selects an action.
 */
import { ActionSheet, Button } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>Choose an action</Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Share item"
        actions={[{ name: 'Copy link' }, { name: 'Send to a friend' }, { name: 'Save to files' }]}
      />
    </>
  )
}
