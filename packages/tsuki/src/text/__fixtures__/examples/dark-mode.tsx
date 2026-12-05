/**
 * @title Dark Mode
 * @description Previews foreground and primary text on a padded, bordered dark surface.
 */

import { Surface, Text, TsukiProvider, useTsukiTheme } from '@ftsukic/tsuki'

function ThemeText() {
  const { semantic } = useTsukiTheme()
  return (
    <Surface bordered gap={8} padding={16}>
      <Text style={{ color: semantic.colorPrimary }}>主题主色文字</Text>
      <Text style={{ color: semantic.colorForeground }}>深色表面上的正文颜色</Text>
    </Surface>
  )
}

export default function DarkMode() {
  return (
    <TsukiProvider scheme="dark">
      <ThemeText />
    </TsukiProvider>
  )
}
