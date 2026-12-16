/**
 * @title 方向
 * @description 在水平排列的两段文字之间放置垂直分隔线。
 */
import { Divider, Space, Text } from '@ftsukic/tsuki'

export default function Orientation() {
  return (
    <Space gap={8} style={{ height: 48 }}>
      <Text>编辑</Text>
      <Divider orientation="vertical" thickness={2} inset={6} />
      <Text>分享</Text>
    </Space>
  )
}
