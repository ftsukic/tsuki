/**
 * @title Orientation
 * @description Places a vertical divider between two labels in a horizontal layout.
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
