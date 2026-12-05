/**
 * @title Dot and count
 * @description Place a notification dot or count badge over its child.
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Space align="center" gap={32}>
      <Badge dot>
        <Text>Inbox</Text>
      </Badge>
      <Badge count={8}>
        <Text>Messages</Text>
      </Badge>
    </Space>
  )
}
