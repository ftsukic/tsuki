/**
 * @title 红点与数量
 * @description 在子元素上显示通知红点或数量徽标。
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Space align="center" gap={32}>
      <Badge dot>
        <Text>收件箱</Text>
      </Badge>
      <Badge count={8}>
        <Text>消息</Text>
      </Badge>
    </Space>
  )
}
