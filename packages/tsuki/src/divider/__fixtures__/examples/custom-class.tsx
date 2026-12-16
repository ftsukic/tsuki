/**
 * @title 自定义类名
 * @description 通过语义工具类设置分隔线厚度和边框颜色。
 */

import { Divider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function CustomClass() {
  return (
    <View style={{ gap: 10 }}>
      <Text>粗体危险色分隔线</Text>
      <Divider className="h-2 bg-tsuki-danger" />
      <Text>样式由 NativeWind 类名控制</Text>
    </View>
  )
}
