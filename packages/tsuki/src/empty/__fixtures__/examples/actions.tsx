/**
 * @title Actions
 * @description Put a retry or navigation action below the empty state.
 */
import { Button, Empty } from '@ftsukic/tsuki'

export default function Actions() {
  return (
    <Empty
      image="network"
      title="Connection unavailable"
      description="Reconnect to load the latest content."
    >
      <Button onPress={() => undefined}>Try again</Button>
    </Empty>
  )
}
