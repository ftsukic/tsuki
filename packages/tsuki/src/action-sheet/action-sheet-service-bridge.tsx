import { useContext, useLayoutEffect, useRef } from 'react'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayController } from '../overlay/useOverlayController'
import { useTsukiTheme } from '../theme/theme'
import { bindActionSheetService, releaseActionSheetService } from './imperative'
import type { ActionSheetServiceBridgeProps } from './types'

/** Binds an ActionSheetService to the nearest TsukiProvider Root and Theme scope. */
export function ActionSheetServiceBridge({ service }: ActionSheetServiceBridgeProps) {
  const controller = useOverlayController()
  const registry = useContext(OverlayRegistryContext)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.ActionSheet.animationDuration)
  durationRef.current = theme.components.ActionSheet.animationDuration

  if (!registry) {
    throw new Error('ActionSheetServiceBridge must be used inside a root TsukiProvider.')
  }

  useLayoutEffect(() => {
    const binding = bindActionSheetService(service, controller, registry, () => durationRef.current)
    return () => releaseActionSheetService(service, binding)
  }, [controller, registry, service])

  return null
}
