/**
 * @title Basic message
 * @description Shows a brief Toast announcement.
 */
import { Button, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>Show Toast</Button>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        message="Your changes are ready."
        duration={1800}
      />
    </>
  )
}
