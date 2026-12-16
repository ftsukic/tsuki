/**
 * @title 内边距
 * @description 增加容器内边距，让文字与边缘保持更大距离。
 */
import { Surface, Text } from '@ftsukic/tsuki'

export default function Padding() {
  return (
    <Surface padding={24}>
      <Text>内边距为 24 dp</Text>
    </Surface>
  )
}
