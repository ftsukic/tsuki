/**
 * @title 滑动方向
 * @description 比较不同面板位置允许的滑动方向，并调整过度拖动阻力。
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
  const directionLabels = { bottom: '向下', top: '向上', left: '向左', right: '向右' }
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
              {`${{ bottom: '底部', top: '顶部', left: '左侧', right: '右侧', center: '居中' }[nextPosition]}面板`}
            </Button>
          ))}
        </Space>
        <Button size="small" onPress={() => setLocked((value) => !value)}>
          {locked ? '阻力：1（锁定）' : '阻力：0.75（橡皮筋效果）'}
        </Button>
        <Text>
          当前位置：
          {{ bottom: '底部', top: '顶部', left: '左侧', right: '右侧', center: '居中' }[position]}
        </Text>
        <Text>
          允许的方向：{allowedDirections.map((direction) => directionLabels[direction]).join('、')}
        </Text>
        <Text>
          最近滑动方向：{lastDirection === 'None yet' ? '尚未滑动' : directionLabels[lastDirection]}
        </Text>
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
          <Text className="text-lg font-semibold">
            {{ bottom: '底部', top: '顶部', left: '左侧', right: '右侧', center: '居中' }[position]}
            滑动面板
          </Text>
          <Text>
            向{allowedDirections.map((direction) => directionLabels[direction]).join('或')}
            拖动即可关闭。
          </Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </PopupSwiper>
    </>
  )
}
