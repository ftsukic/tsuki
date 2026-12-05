/**
 * @title Theme
 * @description Shows primary foreground text on a surface using the scoped primary color.
 */

import { ConfigProvider, Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'

function ThemeText() {
  const { semantic } = useTsukiTheme()
  return (
    <Surface background={semantic.colorPrimary} padding={16} radius={8}>
      <Text style={{ color: semantic.colorPrimaryForeground }}>主色背景上的主题文字</Text>
    </Surface>
  )
}

export default function Theme() {
  return (
    <ConfigProvider
      theme={{ semantic: { colorPrimary: '#6d28d9', colorPrimaryForeground: '#ffffff' } }}
    >
      <ThemeText />
    </ConfigProvider>
  )
}
