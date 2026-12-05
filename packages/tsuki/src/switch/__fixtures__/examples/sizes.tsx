/**
 * @title Sizes
 * @description Compares small, medium, large, and numeric height sizes.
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
