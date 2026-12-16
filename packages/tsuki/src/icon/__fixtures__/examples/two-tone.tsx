/**
 * @title 双色图标
 * @description 为双色图标分别指定两种颜色。
 */

import { Icon, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function TwoTone() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
      <Icon
        name="CheckCircleTwoTone"
        size={40}
        twoToneColor={[semantic.colorSuccess, semantic.colorSurfaceElevated]}
      />
    </View>
  )
}
