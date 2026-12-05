/**
 * @title Rounded Bottom Panel
 * @description Applies the Popup radius token to a bottom sheet.
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function RoundedPopup() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>Open rounded Popup</Button>
      <Popup position="bottom" round visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">Rounded Popup</Text>
          <Text>Directional radius tokens shape the top corners.</Text>
          <Button onPress={() => setVisible(false)}>Close Popup</Button>
        </View>
      </Popup>
    </>
  )
}
