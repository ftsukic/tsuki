/**
 * @title Alignment
 * @description Centers children with different heights using align and justify.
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
