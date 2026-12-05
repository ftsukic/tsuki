/**
 * @title Custom Class
 * @description NativeWind utilities on the root and sections.
 */

import { Card, Text } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Card className="bg-tsuki-surface-elevated p-3 rounded-xl border border-tsuki-primary">
      <Card.Header className="p-2 border-b border-tsuki-border">
        <Text className="text-tsuki-foreground">自定义标题</Text>
      </Card.Header>
      <Card.Body className="p-4">
        <Text className="text-tsuki-foreground">自定义正文</Text>
      </Card.Body>
    </Card>
  )
}
