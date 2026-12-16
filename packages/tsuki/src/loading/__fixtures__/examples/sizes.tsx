/**
 * @title 尺寸
 * @description 使用 React Native 布局点设置指示器尺寸。
 */
import { Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Sizes() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading size={18} />
      <Loading size={28} />
      <Loading size={40} />
    </View>
  )
}
