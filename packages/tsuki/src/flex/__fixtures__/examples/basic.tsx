/**
 * @title Basic layout
 * @description Shows the deprecated Flex wrapper laying out chips in a row with a gap.
 */
import { Flex, Surface, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Flex gap={8}>
      <Surface bordered padding={8}>
        <Text>编辑</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>分享</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>保存</Text>
      </Surface>
    </Flex>
  )
}
