/**
 * @title Mask and click behavior
 * @description Shows a mask that blocks background taps and closes when pressed.
 */
import { Button, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Interaction() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>Show blocking Toast</Button>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        message="Tap the mask or this Toast to close."
        overlay
        forbidClick
        closeOnPressOverlay
        closeOnPress
        duration={0}
      />
    </>
  )
}
