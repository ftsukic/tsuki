/**
 * @title 水平缩进
 * @description 在父容器边界内对比贴边表面与按主题间距缩进的表面。
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Inset() {
  const { semantic } = useTsukiTheme()

  return (
    <View
      style={{
        gap: 10,
        paddingVertical: 12,
        backgroundColor: semantic.colorFill,
        borderColor: semantic.colorBorder,
        borderWidth: 1,
      }}
    >
      <Text style={{ color: semantic.colorMuted, fontSize: 12, marginHorizontal: 8 }}>
        父容器边界参考
      </Text>
      <Surface bordered>
        <Text style={{ color: semantic.colorForeground }}>未启用 inset：左右贴合边界</Text>
      </Surface>
      <Surface bordered inset>
        <Text style={{ color: semantic.colorForeground }}>启用 inset：左右各缩进主题间距</Text>
      </Surface>
    </View>
  )
}
