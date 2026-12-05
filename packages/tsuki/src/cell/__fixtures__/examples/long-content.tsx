/**
 * @title Long content
 * @description Limits long primitive titles and values to one, two, or three visible lines.
 */
import { Cell, CellGroup } from '@ftsukic/tsuki'

const longTitle = '这是一段较长的标题内容，用来观察 titleLines 设置后的截断效果。'
const longValue = '这是一段较长的值内容，用来观察 valueLines 设置后的截断效果。'

export default function LongContent() {
  return (
    <CellGroup border={false}>
      <Cell title={longTitle} titleLines={1} />
      <Cell title={longTitle} titleLines={2} showArrow />
      <Cell title="单行值" value={longValue} valueLines={1} showArrow />
      <Cell title="双行值" value={longValue} valueLines={2} showArrow />
      <Cell title={longTitle} titleLines={3} value={longValue} valueLines={3} showArrow />
    </CellGroup>
  )
}
