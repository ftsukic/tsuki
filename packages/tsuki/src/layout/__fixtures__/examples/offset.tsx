/**
 * @title 列偏移
 * @description 按 24 列网格的列数向右偏移。
 */
import { Col, Row, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Offset() {
  const theme = useTsukiTheme()
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">偏移 6，跨 12 列</Text>
      <Row>
        <Col span={12} offset={6}>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorPrimary,
            }}
          >
            <Text className="text-tsuki-primary-foreground">偏移 6</Text>
          </View>
        </Col>
      </Row>
      <Text className="text-tsuki-muted">偏移 18，跨 6 列</Text>
      <Row>
        <Col span={6} offset={18}>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorFill,
            }}
          >
            <Text className="text-tsuki-foreground">跨 6 列</Text>
          </View>
        </Col>
      </Row>
    </View>
  )
}
