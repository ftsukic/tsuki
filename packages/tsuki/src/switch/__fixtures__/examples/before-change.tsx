/**
 * @title 变更前异步确认
 * @description 异步确认变更，并由调用方控制加载状态。
 */
import { useState } from 'react'
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function BeforeChange() {
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(false)

  return (
    <Space direction="horizontal" gap={12}>
      <Switch
        value={enabled}
        loading={loading}
        accessibilityLabel="确认通知设置"
        beforeChange={async () => {
          setLoading(true)
          await new Promise((resolve) => setTimeout(resolve, 450))
          setLoading(false)
          return true
        }}
        onChange={setEnabled}
      />
      <Text>{enabled ? '通知已开启' : '通知已关闭'}</Text>
    </Space>
  )
}
