/**
 * @title 组合布局
 * @description 将卡片嵌套，并与文字和布局基础组件组合使用。
 */

import { Card, Space, Text } from '@ftsukic/tsuki'

export default function Composition() {
  return (
    <Card>
      <Card.Body>
        <Space direction="vertical" gap={8}>
          <Text>外层内容</Text>
          <Card bordered padding={8}>
            <Text>嵌套内容</Text>
          </Card>
        </Space>
      </Card.Body>
    </Card>
  )
}
