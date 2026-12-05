/**
 * @title Bordered
 * @description Sets a visible theme-colored border and gap around two child labels.
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'

export default function Bordered() {
  const { semantic } = useTsukiTheme()
  return (
    <Surface bordered borderColor={semantic.colorPrimary} borderWidth={2} gap={12}>
      <Text>第一段内容</Text>
      <Text>第二段内容</Text>
    </Surface>
  )
}
