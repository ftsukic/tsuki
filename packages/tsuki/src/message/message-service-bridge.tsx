import { useContext, useLayoutEffect, useRef } from 'react'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayController } from '../overlay/useOverlayController'
import { useTsukiTheme } from '../theme/theme'
import { bindMessageService, releaseMessageService } from './imperative'
import type { MessageServiceBridgeProps } from './types'

/** Binds a MessageService to the nearest TsukiProvider Root and Theme scope. */
export function MessageServiceBridge({ service }: MessageServiceBridgeProps) {
  const controller = useOverlayController()
  const registry = useContext(OverlayRegistryContext)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.Message.animationDuration)
  durationRef.current = theme.components.Message.animationDuration

  if (!registry) throw new Error('MessageServiceBridge must be used inside a root TsukiProvider.')

  useLayoutEffect(() => {
    const binding = bindMessageService(service, controller, registry, () => durationRef.current)
    return () => releaseMessageService(service, binding)
  }, [controller, registry, service])

  return null
}
