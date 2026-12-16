/**
 * @title 对齐方式
 * @description 沿交叉轴居中对齐不同高度的子元素。
 */
import { Space, Surface, Text } from '@ftsukic/tsuki'

export default function Alignment() {
  return (
    <Space align="center" gap={12}>
      <Surface padding={8} bordered>
        <Text>短内容</Text>
      </Surface>
      <Surface padding={24} bordered>
        <Text>高内容</Text>
      </Surface>
    </Space>
  )
}
