/**
 * @title 样式与独立徽标
 * @description 自定义背景、描边和锚点偏移；Badge 也可以独立显示。
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Appearance() {
  return (
    <Space align="center" gap={24}>
      <Badge count={3} color="#7c3aed" bordered offset={[4, -2]}>
        <Text>自定义</Text>
      </Badge>
      <Badge text="测试版" bordered />
    </Space>
  )
}
