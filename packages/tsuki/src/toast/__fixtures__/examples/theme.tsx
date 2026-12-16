/**
 * @title 自定义主题
 * @description 使用 ConfigProvider 定制 Toast 背景、文字、圆角、自动关闭和过渡时长。
 */
import { useState } from 'react'
import { Button, ConfigProvider, Text, Toast } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Theme() {
  const [visible, setVisible] = useState(false)

  return (
    <ConfigProvider
      theme={{
        components: {
          Toast: {
            backgroundColor: '#1f2937',
            textColor: '#f9fafb',
            borderRadius: 20,
            duration: 4200,
            animationDuration: 300,
          },
        },
      }}
    >
      <View style={{ gap: 12, alignItems: 'flex-start' }}>
        <Button onPress={() => setVisible(true)}>显示主题提示</Button>
        <Button variant="outlined" disabled={!visible} onPress={() => setVisible(false)}>
          手动关闭
        </Button>
        <Text>提示默认在 4.2 秒后自动关闭。</Text>
        <Toast visible={visible} onVisibleChange={setVisible} type="success" message="主题已应用" />
      </View>
    </ConfigProvider>
  )
}
