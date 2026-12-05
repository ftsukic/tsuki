/**
 * @title Bottom Safe Area
 * @description Adds the current bottom inset to the panel background and touch area.
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import type { PopupPosition } from '@ftsukic/tsuki'

export default function PopupSafeArea() {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState<PopupPosition>('bottom')

  return (
    <>
      <Button onPress={() => setVisible(true)}>Open safe-area Popup</Button>
      <Popup
        position={position}
        safeAreaInsetBottom={position === 'bottom'}
        safeAreaInsetTop={position === 'top'}
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">{position} safe area</Text>
          <Text>
            {position === 'bottom'
              ? 'Bottom safe area applies to bottom-positioned panels.'
              : 'Top safe area applies to top-positioned panels.'}
          </Text>
          <Button
            variant="outlined"
            onPress={() => setPosition(position === 'bottom' ? 'top' : 'bottom')}
          >
            {`Switch to ${position === 'bottom' ? 'top' : 'bottom'}`}
          </Button>
          <Button onPress={() => setVisible(false)}>Close Popup</Button>
        </View>
      </Popup>
    </>
  )
}
