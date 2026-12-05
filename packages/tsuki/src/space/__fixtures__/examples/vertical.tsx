/**
 * @title Vertical spacing
 * @description Stacks themed chips vertically so the row gap is easy to compare.
 */
import { Space, Surface, Text } from '@ftsukic/tsuki'

export default function Vertical() {
  return (
    <Space direction="vertical" gap={8}>
      <Surface bordered padding={8}>
        <Text>标题</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>说明内容</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>辅助信息</Text>
      </Surface>
    </Space>
  )
}
