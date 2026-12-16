/**
 * @title 必填状态
 * @description 标记必填行。
 */

import { Cell } from '@ftsukic/tsuki'

export default function Required() {
  return <Cell required title="显示名称" value="必填" />
}
