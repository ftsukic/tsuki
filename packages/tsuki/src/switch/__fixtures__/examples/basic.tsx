/**
 * @title Basic
 * @description Places a switch in a Cell settings row.
 */
import { useState } from 'react'
import { Cell, CellGroup, Switch } from '@ftsukic/tsuki'

export default function Basic() {
  const [enabled, setEnabled] = useState(false)

  return (
    <CellGroup title="通知设置">
      <Cell
        title="接收活动提醒"
        value={enabled ? '已开启' : '已关闭'}
        trailing={<Switch value={enabled} onChange={setEnabled} accessibilityLabel="活动提醒" />}
      />
    </CellGroup>
  )
}
