/**
 * @title 尺寸
 * @description 比较显式设置与默认的 SVG 尺寸。
 */
import { Icon } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Sizes() {
  return (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <Icon name="PlusOutlined" size={16} />
      <Icon name="PlusOutlined" />
      <Icon name="PlusOutlined" size={40} />
    </View>
  )
}
