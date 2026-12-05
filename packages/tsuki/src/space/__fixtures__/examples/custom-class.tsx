/**
 * @title NativeWind class names
 * @description Uses NativeWind classes to set a vertical direction and a four-unit gap.
 */
import { Space, Surface, Text } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Space className="flex-col gap-4">
      <Surface bordered padding={8}>
        <Text>第一项</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>第二项</Text>
      </Surface>
    </Space>
  )
}
