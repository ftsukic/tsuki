/**
 * @title Basic
 * @description Separates two content labels with the theme's default horizontal divider.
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
