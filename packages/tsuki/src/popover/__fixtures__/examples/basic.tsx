/**
 * @title Basic Popover
 * @description Tapping the trigger opens a positioned panel; outside press and Android Back close it.
 */
import { Button, Popover } from '@ftsukic/tsuki'

export default function BasicPopover() {
  return (
    <Popover asChild content="This panel is positioned relative to its trigger." placement="bottom">
      <Button variant="outlined">More information</Button>
    </Popover>
  )
}
