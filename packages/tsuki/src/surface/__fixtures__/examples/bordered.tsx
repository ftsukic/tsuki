/**
 * @title 边框与间距
 * @description 对比主题细边框与主色粗边框，并观察子内容之间的间距。
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Bordered() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ gap: 12 }}>
      <Surface bordered gap={6}>
        <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>默认主题边框</Text>
        <Text style={{ color: semantic.colorMuted }}>使用主题色和 hairline 细边框。</Text>
      </Surface>
      <Surface bordered borderColor={semantic.colorPrimary} borderWidth={2} gap={10}>
        <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>自定义主色边框</Text>
        <View style={{ gap: 4, backgroundColor: semantic.colorFill, borderRadius: 8, padding: 10 }}>
          <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>概览</Text>
          <Text style={{ color: semantic.colorMuted }}>第一项信息放在浅色填充块中。</Text>
        </View>
        <View style={{ gap: 4, backgroundColor: semantic.colorFill, borderRadius: 8, padding: 10 }}>
          <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>详细信息</Text>
          <Text style={{ color: semantic.colorMuted }}>第二项与上一项之间由 10dp gap 分隔。</Text>
        </View>
      </Surface>
    </View>
  )
}
