/**
 * @title Basic
 * @description Places an independent checkbox in a Cell settings row.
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
