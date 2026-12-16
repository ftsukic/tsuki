/**
 * @title 颜色
 * @description 比较主题前景色与显式指定的颜色。
 */
import { Icon, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Colors() {
  const { semantic } = useTsukiTheme()
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 16 }}
    >
      <Icon name="SearchOutlined" />
      <Icon name="SearchOutlined" color={semantic.colorPrimary} />
    </View>
  )
}
