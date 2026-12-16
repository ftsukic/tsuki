/**
 * @title 动画策略
 * @description 并排展示减少动态效果的指示器和默认动画指示器。
 */
import { ConfigProvider, Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Motion() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading type="spinner">动态效果</Loading>
      <ConfigProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Loading type="spinner">减少动态效果</Loading>
      </ConfigProvider>
    </View>
  )
}
