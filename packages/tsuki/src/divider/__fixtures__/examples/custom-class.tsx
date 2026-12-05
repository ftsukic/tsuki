/**
 * @title Custom Class
 * @description Replaces the default line height and border color with semantic utility classes.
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
