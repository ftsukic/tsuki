/**
 * @title 自动换行
 * @description 在窄行中排列主题色块，展示间距与换行效果。
 */
import { Space, Surface, Text } from '@ftsukic/tsuki'

export default function Wrap() {
  return (
    <Space gap={8} wrap style={{ width: 190 }}>
      {['草稿', '审核中', '已发布', '已归档'].map((label) => (
        <Surface key={label} bordered padding={8}>
          <Text>{label}</Text>
        </Surface>
      ))}
    </Space>
  )
}
