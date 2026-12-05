/**
 * @title Options
 * @description Uses the semantic primary color, a thicker line, and horizontal inset.
 */

import { Divider, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Options() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ gap: 10 }}>
      <Text>缩进分隔线</Text>
      <Divider color={semantic.colorPrimary} thickness={3} inset={18} />
      <Text>局部选项不改变主题默认值</Text>
    </View>
  )
}
