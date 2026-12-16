/**
 * @title 基础用法
 * @description 在 Cell 设置行中放置独立单选框。
 */
import { useState } from 'react'
import { Cell, CellGroup, Radio } from '@ftsukic/tsuki'

export default function Basic() {
  const [selected, setSelected] = useState(false)

  return (
    <CellGroup title="显示设置">
      <Cell
        title="使用紧凑布局"
        value={selected ? '开启' : '关闭'}
        trailing={
          <Radio checked={selected} onChange={setSelected} accessibilityLabel="使用紧凑布局" />
        }
      />
    </CellGroup>
  )
}
