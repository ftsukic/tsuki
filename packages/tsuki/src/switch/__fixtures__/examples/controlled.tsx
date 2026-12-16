/**
 * @title 受控状态
 * @description 更新父级状态，并在开关旁显示当前值。
 */
import { useState } from 'react'
import { Space, Switch, Text } from '@ftsukic/tsuki'

export default function Controlled() {
  const [enabled, setEnabled] = useState(true)

  return (
    <Space direction="vertical" gap={12}>
      <Switch value={enabled} onChange={setEnabled} accessibilityLabel="受控开关" />
      <Text>当前状态：{enabled ? '已开启' : '已关闭'}</Text>
    </Space>
  )
}
