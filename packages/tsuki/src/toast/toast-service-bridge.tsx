import { useContext, useLayoutEffect, useRef } from 'react'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayController } from '../overlay/useOverlayController'
import { useTsukiTheme } from '../theme/theme'
import { bindToastService, releaseToastService } from './imperative'
import type { ToastServiceBridgeProps } from './types'

/** Binds a ToastService to the nearest TsukiProvider Root and Theme scope. */
export function ToastServiceBridge({ service }: ToastServiceBridgeProps) {
  const controller = useOverlayController()
  const registry = useContext(OverlayRegistryContext)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.Toast.animationDuration)
  durationRef.current = theme.components.Toast.animationDuration

  if (!registry) throw new Error('ToastServiceBridge must be used inside a root TsukiProvider.')

  useLayoutEffect(() => {
    const binding = bindToastService(service, controller, registry, () => durationRef.current)
    return () => releaseToastService(service, binding)
  }, [controller, registry, service])

  return null
}
