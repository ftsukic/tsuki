/**
 * @title Host Lifecycle
 * @description Keeps the Portal entry pending while its named Host is unmounted, then restores it.
 */
import { useState } from 'react'
import type { ComponentType } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { Button, Portal, PortalHost, Surface, Text } from '@ftsukic/tsuki'

const NativeWindView = View as unknown as ComponentType<ViewProps & { className: string }>

export default function PortalHostLifecycle() {
  const [hostMounted, setHostMounted] = useState(true)

  return (
    <>
      <Button onPress={() => setHostMounted((mounted) => !mounted)}>
        {hostMounted ? 'Unmount Host' : 'Restore Host'}
      </Button>
      {hostMounted ? (
        <NativeWindView className="relative min-h-28 overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface">
          <PortalHost name="temporary-panel" />
        </NativeWindView>
      ) : null}
      <Portal host="temporary-panel">
        <Surface className="m-3" bordered>
          <Text>The owner remains mounted while this Host is away.</Text>
        </Surface>
      </Portal>
    </>
  )
}
