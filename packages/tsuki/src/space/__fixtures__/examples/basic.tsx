/**
 * @title 水平间距
 * @description 在横向排列的主题色块之间设置固定间距。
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
