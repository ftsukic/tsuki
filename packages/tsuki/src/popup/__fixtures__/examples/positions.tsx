/**
 * @title Five Positions
 * @description Switches between centered, edge-aligned, and side Popup layouts.
 */
import { useState } from 'react'
import { Button, Popup, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import type { PopupPosition } from '@ftsukic/tsuki'

const positions: PopupPosition[] = ['center', 'top', 'bottom', 'left', 'right']

export default function PopupPositions() {
  const [position, setPosition] = useState<PopupPosition>('center')
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Text>Position: {position}</Text>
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
      <Popup position={position} visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">{position} Popup</Text>
          <Text>This panel is positioned at the selected edge.</Text>
          <Button onPress={() => setVisible(false)}>Close Popup</Button>
        </View>
      </Popup>
    </>
  )
}
