/**
 * @title 尺寸
 * @description 比较 small、medium 和 large 三种尺寸的高度。
 */
import { Button } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Sizes() {
  return (
    <View style={{ gap: 8, alignItems: 'flex-start' }}>
      <Button size="small">小</Button>
      <Button size="medium">中</Button>
      <Button size="large">大</Button>
    </View>
  )
}
