/**
 * @title Vertical layout
 * @description Stacks the indicator above its label.
 */
import { Loading } from '@ftsukic/tsuki'

export default function Vertical() {
  return (
    <Loading vertical type="spinner">
      Syncing records
    </Loading>
  )
}
