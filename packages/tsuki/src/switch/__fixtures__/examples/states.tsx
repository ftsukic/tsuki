/**
 * @title 状态
 * @description 展示禁用状态，以及由调用方控制的加载状态。
 */
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function States() {
  return (
    <Space direction="vertical" gap={16}>
      <Space align="center" gap={12}>
        <Switch disabled defaultValue />
        <Text>已开启且禁用</Text>
      </Space>
      <Space align="center" gap={12}>
        <Switch loading defaultValue />
        <Text>已开启且正在加载</Text>
      </Space>
      <Space align="center" gap={12}>
        <Switch loading defaultValue={false} />
        <Text>已关闭且正在加载</Text>
      </Space>
    </Space>
  )
}
