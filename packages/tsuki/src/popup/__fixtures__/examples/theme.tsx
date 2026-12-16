/**
 * @title 面板主题
 * @description 在局部作用域覆盖 Popup 背景、遮罩、圆角和动画时长。
 */
import { useState } from 'react'
import { Button, ConfigProvider, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupThemeExample() {
  const [visible, setVisible] = useState(false)

  return (
    <ConfigProvider
      theme={{
        components: {
          Popup: {
            backgroundColor: '#172554',
            overlayColor: 'rgba(15, 23, 42, 0.72)',
            borderRadius: 24,
            animationDuration: 320,
          },
        },
      }}
    >
      <Button onPress={() => setVisible(true)}>打开主题面板</Button>
      <Popup position="bottom" round visible={visible} onVisibleChange={setVisible}>
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold text-white">局部面板主题</Text>
          <Text className="text-white">深色面板在两种配色方案下都保持清晰易读。</Text>
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </Popup>
    </ConfigProvider>
  )
}
