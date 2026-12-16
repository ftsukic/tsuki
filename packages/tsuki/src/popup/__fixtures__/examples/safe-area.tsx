/**
 * @title 底部安全区域
 * @description 将当前底部安全区内边距应用于面板背景和触摸区域。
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
      <Button onPress={() => setVisible(true)}>打开安全区域面板</Button>
      <Popup
        position={position}
        safeAreaInsetBottom={position === 'bottom'}
        safeAreaInsetTop={position === 'top'}
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">
            {position === 'bottom' ? '底部' : '顶部'}安全区域
          </Text>
          <Text>
            {position === 'bottom'
              ? '底部安全区域设置会应用于位于底部的面板。'
              : '顶部安全区域设置会应用于位于顶部的面板。'}
          </Text>
          <Button
            variant="outlined"
            onPress={() => setPosition(position === 'bottom' ? 'top' : 'bottom')}
          >
            {position === 'bottom' ? '切换到顶部' : '切换到底部'}
          </Button>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </>
  )
}
