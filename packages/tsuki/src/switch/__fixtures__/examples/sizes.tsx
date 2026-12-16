/**
 * @title 尺寸
 * @description 比较小、中、大三种预设尺寸和数值高度。
 */
import { Space, Switch } from '@ftsukic/tsuki'

export default function Sizes() {
  return (
    <Space align="center" gap={20}>
      <Switch size="small" defaultValue />
      <Switch size="medium" defaultValue />
      <Switch size="large" defaultValue />
      <Switch size={28} defaultValue />
    </Space>
  )
}
