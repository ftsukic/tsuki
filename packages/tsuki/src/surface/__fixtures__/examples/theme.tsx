/**
 * @title 主题
 * @description 覆盖 Surface 的间距和圆角，同时保留当前配色模式的颜色。
 */
import { ConfigProvider, Surface, Text } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider theme={{ components: { Surface: { padding: 24, borderRadius: 20 } } }}>
      <Surface bordered>
        <Text>当前配色方案中的局部表面主题</Text>
      </Surface>
    </ConfigProvider>
  )
}
