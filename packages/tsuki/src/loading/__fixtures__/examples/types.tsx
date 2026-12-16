/**
 * @title 指示器类型
 * @description 比较圆弧指示器和八段式旋转指示器。
 */
import { Loading } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Types() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading type="circular">圆形指示器</Loading>
      <Loading type="spinner">旋转指示器</Loading>
    </View>
  )
}
