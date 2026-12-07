/**
 * @title Week view and week start
 * @description Displays one week beginning on Sunday and navigates by week.
 */
import { Calendar } from '@ftsukic/tsuki'

export default function Week() {
  return <Calendar mode="week" weekStartsOn={0} defaultCurrentDate={new Date(2026, 5, 17)} />
}
