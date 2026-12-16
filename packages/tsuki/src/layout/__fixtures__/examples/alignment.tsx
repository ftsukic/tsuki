/**
 * @title 行对齐与换行
 * @description 展示行的 justify、align 和 wrap 控制方式。
 */
import { Col, Row, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Alignment() {
  const theme = useTsukiTheme()
  const block = (label: string, height: number, primary = false) => (
    <View
      style={{
        height,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: primary ? theme.semantic.colorPrimary : theme.semantic.colorFill,
      }}
    >
      <Text className={primary ? 'text-tsuki-primary-foreground' : 'text-tsuki-foreground'}>
        {label}
      </Text>
    </View>
  )
  return (
    <View style={{ gap: 12 }}>
      <Text className="text-tsuki-muted">justify=center，align=center</Text>
      <Row justify="center" align="center" style={{ height: 80 }}>
        <Col span={6}>{block('A', 36)}</Col>
        <Col span={6} offset={1}>
          {block('B', 52, true)}
        </Col>
      </Row>
      <Text className="text-tsuki-muted">justify=space-between，align=flex-end</Text>
      <Row justify="space-between" align="flex-end" style={{ height: 80 }}>
        <Col span={6}>{block('Start', 32, true)}</Col>
        <Col span={6}>{block('End', 56)}</Col>
      </Row>
      <Text className="text-tsuki-muted">wrap = false</Text>
      <Row wrap={false}>
        <Col span={16}>{block('16', 44)}</Col>
        <Col span={16}>{block('16', 44, true)}</Col>
      </Row>
    </View>
  )
}
