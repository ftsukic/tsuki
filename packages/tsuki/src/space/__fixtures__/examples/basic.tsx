/**
 * @title Horizontal spacing
 * @description Shows a fixed gap between themed chips arranged in a horizontal row.
 */
import { Space, Surface, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Space gap={8}>
      <Surface bordered padding={8}>
        <Text>编辑</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>分享</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>保存</Text>
      </Surface>
    </Space>
  )
}
