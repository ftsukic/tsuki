/**
 * @title Theme
 * @description Overrides Surface spacing and radius while retaining active-scheme colors.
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
