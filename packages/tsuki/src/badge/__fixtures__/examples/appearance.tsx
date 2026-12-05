/**
 * @title Appearance and standalone badge
 * @description Customize the background, outline, and anchored offset; Badge also renders alone.
 */
import { Badge, Space, Text } from '@ftsukic/tsuki'

export default function Appearance() {
  return (
    <Space align="center" gap={24}>
      <Badge count={3} color="#7c3aed" bordered offset={[4, -2]}>
        <Text>Custom</Text>
      </Badge>
      <Badge text="Beta" bordered />
    </Space>
  )
}
