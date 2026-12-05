/**
 * @title States
 * @description Shows disabled and caller-controlled loading states.
 */
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function States() {
  return (
    <Space direction="vertical" gap={16}>
      <Space align="center" gap={12}>
        <Switch disabled defaultValue />
        <Text>Disabled and on</Text>
      </Space>
      <Space align="center" gap={12}>
        <Switch loading defaultValue />
        <Text>Loading and on</Text>
      </Space>
    </Space>
  )
}
