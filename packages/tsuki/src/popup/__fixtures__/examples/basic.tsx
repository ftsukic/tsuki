/**
 * @title Basic Popup
 * @description Opens a bottom panel and closes it from an action in its content.
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Button, Popup, Text } from '@ftsukic/tsuki'

export default function BasicPopup() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>Open Popup</Button>
      <Popup position="bottom" visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">Profile details</Text>
          <Text>Popup content stays mounted during its exit transition.</Text>
          <Button onPress={() => setVisible(false)}>Close Popup</Button>
        </View>
      </Popup>
    </>
  )
}
