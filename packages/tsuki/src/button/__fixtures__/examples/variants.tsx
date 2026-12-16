/**
 * @title 变体
 * @description 比较实心、次级填充、描边、幽灵和链接按钮。
 */
import { Button } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Variants() {
  return (
    <View style={{ gap: 8 }}>
      <Button>实心</Button>
      <Button variant="secondary">次级填充</Button>
      <Button variant="outlined">描边</Button>
      <Button variant="ghost">幽灵</Button>
      <View style={{ alignItems: 'flex-start' }}>
        <Button variant="link">链接</Button>
      </View>
    </View>
  )
}
