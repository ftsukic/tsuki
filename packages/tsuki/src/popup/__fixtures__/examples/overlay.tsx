/**
 * @title Overlay Press
 * @description Reports mask presses and requests a close without duplicating visibility callbacks.
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupOverlay() {
  const [visible, setVisible] = useState(false)
  const [pressCount, setPressCount] = useState(0)
  const [closeOnOverlay, setCloseOnOverlay] = useState(true)

  return (
    <>
      <Button onPress={() => setVisible(true)}>Open Popup</Button>
      <Text>Mask presses: {pressCount}</Text>
      <Text>Mask press closes: {closeOnOverlay ? 'yes' : 'no'}</Text>
      <Popup
        closeOnPressOverlay={closeOnOverlay}
        visible={visible}
        onVisibleChange={setVisible}
        onPressOverlay={() => setPressCount((count) => count + 1)}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">
            {closeOnOverlay ? 'Mask press closes this panel' : 'Mask press keeps this panel open'}
          </Text>
          <Text>Mask presses: {pressCount}</Text>
          <Button variant="outlined" onPress={() => setCloseOnOverlay((value) => !value)}>
            {closeOnOverlay ? 'Disable mask close' : 'Enable mask close'}
          </Button>
          <Button onPress={() => setVisible(false)}>Close Popup</Button>
        </View>
      </Popup>
    </>
  )
}
