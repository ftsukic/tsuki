/**
 * @title 24 列布局网格
 * @description 将一行拆分为 24 列网格，并展示等分的 flex 列。
 */
import { Col, Row, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const theme = useTsukiTheme()
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">12 / 12 与 8 / 8 / 8 列布局</Text>
      <Row>
        <Col span={12}>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorPrimary,
            }}
          >
            <Text className="text-tsuki-primary-foreground">跨 12 列</Text>
          </View>
        </Col>
        <Col span={12}>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorFill,
            }}
          >
            <Text className="text-tsuki-foreground">跨 12 列</Text>
          </View>
        </Col>
      </Row>
      <Row>
        {[1, 2, 3].map((item) => (
          <Col key={item} span={8}>
            <View
              style={{
                height: 44,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.semantic.colorFill,
              }}
            >
              <Text className="text-tsuki-foreground">跨 8 列</Text>
            </View>
          </Col>
        ))}
      </Row>
      <Row>
        <Col>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorPrimary,
            }}
          >
            <Text className="text-tsuki-primary-foreground">flex 1</Text>
          </View>
        </Col>
        <Col>
          <View
            style={{
              height: 44,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.semantic.colorFill,
            }}
          >
            <Text className="text-tsuki-foreground">flex 1</Text>
          </View>
        </Col>
      </Row>
    </View>
  )
}
