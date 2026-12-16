/**
 * @title 分组缩进
 * @description 为相关行组成的分组添加内缩间距。
 */

import { Cell } from '@ftsukic/tsuki'

export default function GroupInset() {
  return (
    <Cell.Group inset title="个人资料">
      <Cell title="姓名" value="王小明" />
      <Cell title="电子邮箱" showArrow />
    </Cell.Group>
  )
}
