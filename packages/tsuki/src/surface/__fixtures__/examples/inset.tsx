/**
 * @title 内缩间距
 * @description 比较全宽表面与使用主题水平内缩间距的表面。
 */
import { Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Inset() {
  return (
    <View style={{ gap: 12 }}>
      <Surface bordered>
        <Text>未启用 inset</Text>
      </Surface>
      <Surface bordered inset>
        <Text>启用主题水平缩进</Text>
      </Surface>
    </View>
  )
}
