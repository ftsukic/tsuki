/**
 * @title 标题区
 * @description 在自定义标题中添加图标。
 */

import { Card, Icon, Space, Text } from '@ftsukic/tsuki'

export default function Header() {
  return (
    <Card>
      <Card.Header>
        <Space gap={8} align="center">
          <Icon name="InfoCircleOutlined" />
          <Text>项目详情</Text>
        </Space>
      </Card.Header>
    </Card>
  )
}
