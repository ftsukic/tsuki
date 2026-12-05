/**
 * @title Swipe to Dismiss
 * @description Opens a bottom sheet that can be dismissed by dragging, pressing the mask, or using its close button.
 */
import { useState } from 'react'
import { Button, PopupSwiper, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupSwiperBasic() {
  const [visible, setVisible] = useState(false)
  const [pixelThreshold, setPixelThreshold] = useState(false)
  const [lastClose, setLastClose] = useState('None yet')

  return (
    <>
      <Space direction="vertical" gap={8}>
        <Button onPress={() => setVisible(true)}>Open swipe sheet</Button>
        <Button
          size="small"
          variant="outlined"
          onPress={() => setPixelThreshold((value) => !value)}
        >
          {pixelThreshold ? 'Threshold: 120 px' : 'Threshold: 0.3 ratio'}
        </Button>
        <Text>Last close: {lastClose}</Text>
      </Space>
      <PopupSwiper
        closeable
        distanceToClose={pixelThreshold ? 120 : 0.3}
        onPressOverlay={() => setLastClose('Mask press')}
        onSwipeClose={(direction) => setLastClose(`Swipe ${direction}`)}
        position="bottom"
        round
        safeAreaInsetBottom
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">Drag this sheet down to close</Text>
          <Text>Swipe, tap the mask, or use either close button.</Text>
          <Button
            onPress={() => {
              setLastClose('Content button')
              setVisible(false)
            }}
          >
            Close sheet
          </Button>
        </View>
      </PopupSwiper>
    </>
  )
}
