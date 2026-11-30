/**
 * @title Motion policy
 * @description Shows a reduced-motion indicator alongside the animated default.
 */
import { ConfigProvider, Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Motion() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading type="spinner">Animated</Loading>
      <ConfigProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Loading type="spinner">Reduced motion</Loading>
      </ConfigProvider>
    </View>
  )
}
