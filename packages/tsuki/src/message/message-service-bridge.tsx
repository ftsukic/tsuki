import { useContext, useLayoutEffect } from 'react'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayController } from '../overlay/useOverlayController'
import { bindMessageService, releaseMessageService } from './imperative'
import type { MessageServiceBridgeProps } from './types'

/** Binds a MessageService to the nearest TsukiProvider Root and Theme scope. */
export function MessageServiceBridge({ service }: MessageServiceBridgeProps) {
  const controller = useOverlayController()
  const registry = useContext(OverlayRegistryContext)

  if (!registry) throw new Error('MessageServiceBridge must be used inside a root TsukiProvider.')

  useLayoutEffect(() => {
    const binding = bindMessageService(service, controller, registry)
    return () => releaseMessageService(service, binding)
  }, [controller, registry, service])

  return null
}
