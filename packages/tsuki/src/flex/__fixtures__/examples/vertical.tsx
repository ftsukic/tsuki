/**
 * @title Vertical layout
 * @description Stacks chips vertically through the flexDirection prop.
 */
import { Flex, Surface, Text } from '@ftsukic/tsuki'

export default function Vertical() {
  return (
    <Flex flexDirection="column" gap={8}>
      <Surface bordered padding={8}>
        <Text>标题</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>说明内容</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>辅助信息</Text>
      </Surface>
    </Flex>
  )
}
