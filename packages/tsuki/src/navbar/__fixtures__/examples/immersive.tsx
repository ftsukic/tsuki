/**
 * @title Immersive header
 * @description Extend a transparent Navbar into the safe area.
 */
import { Navbar } from '@ftsukic/tsuki'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { View } from 'react-native'

export default function Immersive() {
  return (
    <SafeAreaProvider>
      <View style={{ overflow: 'hidden', borderRadius: 12, backgroundColor: '#0369a1' }}>
        <Navbar
          title="Explore"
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
