/**
 * @title 垂直布局
 * @description 将指示器放在文本标签上方。
 */
import { Loading } from '@ftsukic/tsuki'

export default function Vertical() {
  return (
    <Loading vertical type="spinner">
      正在同步记录
    </Loading>
  )
}
