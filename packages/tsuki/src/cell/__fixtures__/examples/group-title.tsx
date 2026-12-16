/**
 * @title 分组标题
 * @description 为分组添加标题和补充说明。
 */

import { Cell } from '@ftsukic/tsuki'

export default function GroupTitle() {
  return (
    <Cell.Group title="偏好设置" extra="选填">
      <Cell title="通知" />
    </Cell.Group>
  )
}
