/**
 * @title 基础用法
 * @description 在 Cell 设置行中放置独立复选框。
 */
import { useState } from 'react'
import { Cell, CellGroup, Checkbox } from '@ftsukic/tsuki'

export default function Basic() {
  const [enabled, setEnabled] = useState(true)

  return (
    <CellGroup title="隐私设置">
      <Cell
        title="允许个性化推荐"
        value={enabled ? '允许' : '关闭'}
        trailing={
          <Checkbox checked={enabled} onChange={setEnabled} accessibilityLabel="个性化推荐" />
        }
      />
    </CellGroup>
  )
}
