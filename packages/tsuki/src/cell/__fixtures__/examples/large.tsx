/**
 * @title Large size
 * @description Compares normal and large typography, minimum height, and vertical padding.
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
