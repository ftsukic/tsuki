/**
 * @title 主题
 * @description 在主色表面上显示使用作用域主色的前景文字。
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
