/**
 * @title 边框样式
 * @description 为两个子内容添加主题色边框和间距。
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
