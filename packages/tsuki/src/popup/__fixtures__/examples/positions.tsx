/**
 * @title 五种位置
 * @description 切换居中、贴边和侧边面板布局。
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
      <Text>
        当前位置：
        {{ center: '居中', top: '顶部', bottom: '底部', left: '左侧', right: '右侧' }[position]}
      </Text>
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
            {`${{ center: '居中', top: '顶部', bottom: '底部', left: '左侧', right: '右侧' }[nextPosition]}面板`}
          </Button>
        ))}
      </Space>
      <Popup position={position} visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">
            {{ center: '居中', top: '顶部', bottom: '底部', left: '左侧', right: '右侧' }[position]}
            面板
          </Text>
          <Text>此面板显示在所选位置。</Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </>
  )
}
