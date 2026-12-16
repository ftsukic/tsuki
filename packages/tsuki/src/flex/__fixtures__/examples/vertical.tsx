/**
 * @title 垂直排列
 * @description 通过 flexDirection 属性将色块纵向排列。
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
