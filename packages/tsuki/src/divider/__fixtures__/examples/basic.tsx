/**
 * @title 基础用法
 * @description 使用主题默认的水平分隔线分隔两段内容。
 */

import { Divider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ gap: 10 }}>
      <Text>账户信息</Text>
      <Divider />
      <Text>隐私设置</Text>
    </View>
  )
}
