/**
 * @title Swipe Directions
 * @description Compares permitted swipe directions across Popup positions and adjusts over-drag resistance.
 */
import { useState } from 'react'
import { Button, PopupSwiper, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import type { PopupPosition, PopupSwipeDirection } from '@ftsukic/tsuki'

const positions: PopupPosition[] = ['bottom', 'top', 'left', 'right', 'center']

export default function PopupSwiperDirections() {
  const [position, setPosition] = useState<PopupPosition>('bottom')
  const [visible, setVisible] = useState(false)
  const [locked, setLocked] = useState(false)
  const [lastDirection, setLastDirection] = useState<PopupSwipeDirection | 'None yet'>('None yet')
  const allowedDirections: PopupSwipeDirection[] =
    position === 'center' ? ['bottom', 'right', 'left', 'top'] : [position]

  return (
    <>
      <Space direction="vertical" gap={8}>
        <Space wrap gap={8}>
          {positions.map((nextPosition) => (
            <Button
              key={nextPosition}
              size="small"
              variant="outlined"
              onPress={() => {
                setPosition(nextPosition)
                setVisible(true)
              }}
            >
              {`Open ${nextPosition}`}
            </Button>
          ))}
        </Space>
        <Button size="small" onPress={() => setLocked((value) => !value)}>
          {locked ? 'Resistance: 1 locked' : 'Resistance: 0.75 rubber-band'}
        </Button>
        <Text>Active position: {position}</Text>
        <Text>Allowed directions: {allowedDirections.join(', ')}</Text>
        <Text>Last swipe direction: {lastDirection}</Text>
      </Space>
      <PopupSwiper
        allowSwipeDirections={allowedDirections}
        closeable
        exitDirection={position === 'center' ? 'bottom' : undefined}
        onPressOverlay={() => setVisible(false)}
        onSwipeClose={setLastDirection}
        position={position}
        resistance={locked ? 1 : 0.75}
        round
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">{position} PopupSwiper</Text>
          <Text>Drag toward {allowedDirections.join(' or ')} to dismiss.</Text>
          <Button onPress={() => setVisible(false)}>Close sheet</Button>
        </View>
      </PopupSwiper>
    </>
  )
}
