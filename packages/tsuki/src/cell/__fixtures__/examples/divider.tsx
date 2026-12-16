/**
 * @title 分隔线
 * @description 比较自动显示、隐藏和强制显示的行分隔线。
 */

import { Cell } from '@ftsukic/tsuki'

export default function Divider() {
  return (
    <Cell.Group border={false}>
      <Cell title="默认分隔线" />
      <Cell title="隐藏分隔线" divider={false} />
      <Cell title="最后一行显示分隔线" divider />
    </Cell.Group>
  )
}
