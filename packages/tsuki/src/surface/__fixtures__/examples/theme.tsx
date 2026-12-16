/**
 * @title 主题
 * @description 对比默认内边距和圆角与局部覆盖后的更大尺寸，并保留当前配色。
 */
import { ConfigProvider, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Theme() {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontWeight: '600' }}>默认主题 · 内边距 16dp · 圆角 12dp</Text>
        <Surface bordered>
          <Text>默认表面主题，使用当前浅色或深色配色。</Text>
        </Surface>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontWeight: '600' }}>局部覆盖 · 内边距 24dp · 圆角 20dp</Text>
        <ConfigProvider theme={{ components: { Surface: { padding: 24, borderRadius: 20 } } }}>
          <Surface bordered>
            <Text>只调整表面尺寸，颜色仍沿用当前配色方案。</Text>
          </Surface>
        </ConfigProvider>
      </View>
    </View>
  )
}
