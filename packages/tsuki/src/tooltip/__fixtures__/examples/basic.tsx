/**
 * @title Long-press hint
 * @description Shows an informational Tooltip on long press without an outside hit-test layer.
 */
import { Button, Tooltip } from '@ftsukic/tsuki'

export default function BasicTooltip() {
  return (
    <Tooltip
      asChild
      autoCloseDuration={2400}
      content="Long press reveals this short hint, which closes automatically."
      testID="tooltip-basic-trigger"
    >
      <Button variant="outlined">Press and hold for help</Button>
    </Tooltip>
  )
}
