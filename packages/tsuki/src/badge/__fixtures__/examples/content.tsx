/**
 * @title 数量与自定义文字
 * @description 使用 maxCount 限制数量、显式显示零，或展示自定义文字。
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Content() {
  return (
    <Space align="center" gap={16}>
      <Badge count={128}>
        <Text>更新</Text>
      </Badge>
      <Badge count={0} showZero>
        <Text>任务</Text>
      </Badge>
      <Badge text="新消息">
        <Text>收件箱</Text>
      </Badge>
    </Space>
  )
}
