/**
 * @title 内容分区
 * @description 展示 Card 的三个可选分区。
 */

import { Card, Text } from '@ftsukic/tsuki'

export default function Sections() {
  return (
    <Card bordered>
      <Card.Header>
        <Text>标题区</Text>
      </Card.Header>
      <Card.Body>
        <Text>主体内容</Text>
      </Card.Body>
      <Card.Footer>
        <Text>页脚</Text>
      </Card.Footer>
    </Card>
  )
}
