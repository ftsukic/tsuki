/**
 * @title 沉浸式导航栏
 * @description 将透明 Navbar 延伸至安全区域。
 */
import { Navbar } from '@ftsukic/tsuki'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { View } from 'react-native'

export default function Immersive() {
  return (
    <SafeAreaProvider>
      <View style={{ overflow: 'hidden', borderRadius: 12, backgroundColor: '#0369a1' }}>
        <Navbar
          title="探索"
          showBack
          transparent
          safeAreaInsetTop
          border={false}
          styles={{ titleText: { color: '#ffffff' } }}
        />
        <View style={{ height: 64 }} />
      </View>
    </SafeAreaProvider>
  )
}
