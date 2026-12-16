/**
 * @title 大号尺寸
 * @description 比较 normal 与 large 尺寸的字体、最小高度和垂直内边距。
 */
import { Cell, CellGroup } from '@ftsukic/tsuki'

export default function Large() {
  return (
    <CellGroup border={false}>
      <Cell title="普通尺寸" description="默认 normal 尺寸" value="14 dp" />
      <Cell size="large" title="大号尺寸" description="更大的文字与垂直留白" value="16 dp" />
    </CellGroup>
  )
}
