import { useContext, useLayoutEffect, useRef } from 'react'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayController } from '../overlay/useOverlayController'
import { useTsukiTheme } from '../theme/theme'
import { bindNotifyService, releaseNotifyService } from './imperative'
import type { NotifyServiceBridgeProps } from './types'

/** Binds a NotifyService to the nearest TsukiProvider Root and Theme scope. */
export function NotifyServiceBridge({ service }: NotifyServiceBridgeProps) {
  const controller = useOverlayController()
  const registry = useContext(OverlayRegistryContext)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.Notify.animationDuration)
  durationRef.current = theme.components.Notify.animationDuration

  if (!registry) throw new Error('NotifyServiceBridge must be used inside a root TsukiProvider.')

  useLayoutEffect(() => {
    const binding = bindNotifyService(service, controller, registry, () => durationRef.current)
    return () => releaseNotifyService(service, binding)
  }, [controller, registry, service])

  return null
}
