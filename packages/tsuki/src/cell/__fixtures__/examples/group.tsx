/**
 * @title 分组
 * @description 将相关设置项归为一组。
 */

import { Cell, CellGroup } from '@ftsukic/tsuki'

export default function Group() {
  return (
    <CellGroup>
      <Cell title="账户" />
      <Cell title="隐私" />
    </CellGroup>
  )
}
