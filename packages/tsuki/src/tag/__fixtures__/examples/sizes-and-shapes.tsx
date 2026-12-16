/**
 * @title 尺寸与形状
 * @description 对比三种尺寸，以及方形、圆角和圆形外观。
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SizesAndShapes() {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Tag size="small">小号</Tag>
        <Tag size="medium">中号</Tag>
        <Tag size="large">大号</Tag>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Tag shape="square">方形</Tag>
        <Tag shape="fillet">圆角</Tag>
        <Tag shape="round">圆形</Tag>
      </View>
    </View>
  )
}
