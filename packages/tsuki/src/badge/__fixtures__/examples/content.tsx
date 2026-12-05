/**
 * @title Count and custom text
 * @description Cap a count at maxCount, show zero explicitly, or render custom text.
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Content() {
  return (
    <Space align="center" gap={16}>
      <Badge count={128}>
        <Text>Updates</Text>
      </Badge>
      <Badge count={0} showZero>
        <Text>Tasks</Text>
      </Badge>
      <Badge text="New">
        <Text>Inbox</Text>
      </Badge>
    </Space>
  )
}
