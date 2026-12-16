/**
 * @title 对齐方式
 * @description 使用 align 和 justify 居中对齐不同高度的子元素。
 */
import { Flex, Surface, Text } from '@ftsukic/tsuki'

export default function Alignment() {
  return (
    <Flex align="center" gap={12} justify="center">
      <Surface padding={8} bordered>
        <Text>短内容</Text>
      </Surface>
      <Surface padding={24} bordered>
        <Text>高内容</Text>
      </Surface>
    </Flex>
  )
}
