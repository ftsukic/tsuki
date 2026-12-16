/**
 * @title NativeWind 类名
 * @description 使用 NativeWind 类名设置纵向排列和 4 单位间距。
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
