/**
 * @title Host 生命周期
 * @description 命名 Host 卸载期间保留 Portal 条目，并在 Host 恢复后重新显示。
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
        {hostMounted ? '卸载 Host' : '恢复 Host'}
      </Button>
      {hostMounted ? (
        <NativeWindView className="relative min-h-28 overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface">
          <PortalHost name="temporary-panel" />
        </NativeWindView>
      ) : null}
      <Portal host="temporary-panel">
        <Surface className="m-3" bordered>
          <Text>Host 卸载期间，所属组件仍保持挂载。</Text>
        </Surface>
      </Portal>
    </>
  )
}
