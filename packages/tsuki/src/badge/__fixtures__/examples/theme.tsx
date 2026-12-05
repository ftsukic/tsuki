/**
 * @title Theme colors
 * @description The default badge follows the scoped semantic danger and foreground colors.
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
        <Text>Theme override</Text>
      </Badge>
    </ConfigProvider>
  )
}
