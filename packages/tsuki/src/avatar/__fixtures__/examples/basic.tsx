/**
 * @title 尺寸与形状
 * @description 对比五种预设尺寸、自定义尺寸，以及圆形和方形头像。
 */
import { Avatar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar size="ultraSmall" text="甲" />
      <Avatar size="small" text="乙" />
      <Avatar size="medium" text="丙" />
      <Avatar size="large" text="丁" />
      <Avatar size="huge" text="戊" />
      <Avatar size={48} shape="square" text="48" background="#dbeafe" color="#1d4ed8" />
    </View>
  )
}
