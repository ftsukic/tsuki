/**
 * @title 水平与垂直间距
 * @description 分别设置单值水平间距和二维间距。
 */
import { Col, Row, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Gutter() {
  const theme = useTsukiTheme()
  const tile = {
    height: 44,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.semantic.colorFill,
  }
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">单值 gutter = 水平间距</Text>
      <Row gutter={12}>
        {[1, 2, 3].map((item) => (
          <Col key={item} span={8}>
            <View style={tile}>
              <Text className="text-tsuki-foreground">gutter 12</Text>
            </View>
          </Col>
        ))}
      </Row>
      <Text className="text-tsuki-muted">二维 gutter [12, 16]</Text>
      <Row gutter={[12, 16]}>
        {[1, 2, 3, 4].map((item) => (
          <Col key={item} span={12}>
            <View style={tile}>
              <Text className="text-tsuki-foreground">单元格 {item}</Text>
            </View>
          </Col>
        ))}
      </Row>
    </View>
  )
}
