/**
 * @title Scroll and Drag Coordination
 * @description Tests sheet dismissal with a long scrollable list and panel or handle-only drag areas.
 */
import { useState } from 'react'
import { Button, PopupSwiper, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupSwiperScroll() {
  const [visible, setVisible] = useState(false)
  const [handleOnly, setHandleOnly] = useState(false)

  return (
    <>
      <Space direction="vertical" gap={8}>
        <Button onPress={() => setVisible(true)}>Open scrollable sheet</Button>
        <Button size="small" variant="outlined" onPress={() => setHandleOnly((value) => !value)}>
          {handleOnly ? 'Drag area: handle' : 'Drag area: panel'}
        </Button>
      </Space>
      <PopupSwiper
        closeable
        dragArea={handleOnly ? 'handle' : 'panel'}
        onPressOverlay={() => setVisible(false)}
        position="bottom"
        round
        scrollable
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 8, padding: 20 }}>
          <Text className="text-lg font-semibold">Scroll, then pull down from the top</Text>
          <Text>
            Panel mode coordinates scrolling and dragging. Handle mode drags only the grabber.
          </Text>
          {Array.from({ length: 26 }, (_, index) => (
            <Text key={index} className="border-b border-tsuki-border py-3">
              Scroll row {index + 1}
            </Text>
          ))}
          <Button onPress={() => setVisible(false)}>Close sheet</Button>
        </View>
      </PopupSwiper>
    </>
  )
}
