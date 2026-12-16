/**
 * @title 禁用与只读状态
 * @description 比较禁用样式、只读交互和最大值等于最小值的范围。
 */
import { Slider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function States() {
  return (
    <View style={{ gap: 16 }}>
      <Text>已禁用</Text>
      <Slider accessibilityLabel="已禁用" defaultValue={40} disabled />
      <Text>只读</Text>
      <Slider accessibilityLabel="只读" defaultValue={65} readOnly />
      <Text>固定值范围</Text>
      <Slider accessibilityLabel="固定值" min={10} max={10} />
    </View>
  )
}
