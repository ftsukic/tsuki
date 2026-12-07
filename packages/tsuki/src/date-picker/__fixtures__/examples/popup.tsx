/**
 * @title Popup composition
 * @description Presents DatePicker in the shared bottom Popup and closes on confirmation.
 */
import { useState } from 'react'
import { DatePicker, Popup, Text } from '@ftsukic/tsuki'
import { Pressable, View } from 'react-native'

export default function PopupExample() {
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState(new Date(2026, 5, 15))
  return (
    <View>
      <Pressable onPress={() => setVisible(true)}>
        <Text>Choose a date</Text>
      </Pressable>
      <Popup
        visible={visible}
        onVisibleChange={setVisible}
        position="bottom"
        round
        safeAreaInsetBottom
      >
        <DatePicker
          mode="date"
          value={value}
          onChange={setValue}
          onConfirm={() => setVisible(false)}
          onCancel={() => setVisible(false)}
        />
      </Popup>
    </View>
  )
}
