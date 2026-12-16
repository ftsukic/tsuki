/**
 * @title 基础用法
 * @description 通过内置名称显示图标。
 */

import { Icon } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
      <Icon name="CheckOutlined" accessibilityLabel="已完成" />
    </View>
  )
}
