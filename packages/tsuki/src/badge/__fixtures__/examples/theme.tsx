/**
 * @title 主题颜色
 * @description 默认徽标会采用当前主题范围内的语义危险色和前景色。
 */
import { Badge, ConfigProvider, Text } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorDanger: '#6d28d9', colorPrimaryForeground: '#ffffff' },
      }}
    >
      <Badge count={5}>
        <Text>主题覆盖</Text>
      </Badge>
    </ConfigProvider>
  )
}
