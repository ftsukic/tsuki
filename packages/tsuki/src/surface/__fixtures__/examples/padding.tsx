/**
 * @title 内边距对比
 * @description 对比紧凑、默认和宽松内边距下内容块与表面边缘的距离。
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Padding() {
  const { semantic } = useTsukiTheme()
  const examples = [
    { label: '紧凑 · 8dp', padding: 8 },
    { label: '默认 · 16dp', padding: 16 },
    { label: '宽松 · 24dp', padding: 24 },
  ]

  return (
    <View style={{ gap: 10 }}>
      {examples.map(({ label, padding }) => (
        <Surface key={label} bordered padding={padding}>
          <View style={{ backgroundColor: semantic.colorFill, borderRadius: 8, padding: 10 }}>
            <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>{label}</Text>
          </View>
        </Surface>
      ))}
    </View>
  )
}
