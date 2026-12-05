/**
 * @title Keyboard Avoidance
 * @description Keeps a bottom form above the keyboard and scrolls focused fields into view.
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Button, Input, Popup, Text } from '@ftsukic/tsuki'
import type { PopupPosition } from '@ftsukic/tsuki'

export default function PopupKeyboard() {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState<PopupPosition>('bottom')

  const openAt = (nextPosition: PopupPosition) => {
    setPosition(nextPosition)
    setVisible(true)
  }

  return (
    <>
      <Button onPress={() => openAt('bottom')}>Open bottom input form</Button>
      <Button onPress={() => openAt('center')}>Open centered input form</Button>
      <Popup
        keyboardAvoiding
        position={position}
        safeAreaInsetBottom
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">Contact details</Text>
          <Input placeholder="Name" />
          <Input keyboardType="email-address" placeholder="Email" />
          <Input placeholder="Notes" />
          <Button onPress={() => setVisible(false)}>Submit and close</Button>
        </View>
      </Popup>
    </>
  )
}
