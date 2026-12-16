/**
 * @title 周视图与每周起始日
 * @description 显示从周日开始的一周，并按周切换日期。
 */
import { Calendar } from '@ftsukic/tsuki'

export default function Week() {
  return <Calendar mode="week" weekStartsOn={0} defaultCurrentDate={new Date(2026, 5, 17)} />
}
