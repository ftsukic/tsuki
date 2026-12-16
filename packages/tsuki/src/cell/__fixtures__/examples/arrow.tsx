/**
 * @title 箭头方向
 * @description 在不同的行中分别显示向右、向下、向上和向左箭头。
 */

import { Cell } from '@ftsukic/tsuki'

export default function Arrow() {
  return (
    <Cell.Group>
      <Cell title="右向箭头" showArrow arrowDirection="right" />
      <Cell title="向下箭头" showArrow arrowDirection="down" />
      <Cell title="向上箭头" showArrow arrowDirection="up" />
      <Cell title="左向箭头" showArrow arrowDirection="left" />
    </Cell.Group>
  )
}
