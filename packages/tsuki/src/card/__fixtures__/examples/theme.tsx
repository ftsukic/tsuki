/**
 * @title 主题
 * @description 局部覆盖 Card Token。
 */

import { Card, ConfigProvider, Text } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider theme={{ components: { Card: { padding: 8, headerPadding: 4, gap: 12 } } }}>
      <Card bordered>
        <Card.Header className="border-b border-tsuki-border">
          <Text>局部标题</Text>
        </Card.Header>
        <Card.Body>
          <Text>局部内容</Text>
        </Card.Body>
      </Card>
    </ConfigProvider>
  )
}
