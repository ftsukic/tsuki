import { useMemo, useRef } from 'react'
import { useOverlayController } from '../overlay/useOverlayController'
import { useStrictUnmountCleanup } from '../overlay/use-strict-mount-cleanup'
import { useTsukiTheme } from '../theme/theme'
import { createBoundActionSheetController } from './imperative'
import type { ActionSheetController } from './types'

/** Returns an imperative ActionSheet controller bound to the nearest TsukiProvider Root. */
export function useActionSheet(): ActionSheetController {
  const overlayController = useOverlayController()
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.ActionSheet.animationDuration)
  durationRef.current = theme.components.ActionSheet.animationDuration
  const requestsRef = useRef(new Map())
  const nextIdRef = useRef(1)
  const activeRef = useRef(true)

  const controller = useMemo(
    () =>
      createBoundActionSheetController(
        () => (activeRef.current ? overlayController : null),
        requestsRef.current,
        () => nextIdRef.current++,
        () => activeRef.current,
        'Cannot open an ActionSheet from an unmounted useActionSheet() owner.',
        () => durationRef.current,
      ),
    [overlayController],
  )

  useStrictUnmountCleanup(
    () => {
      activeRef.current = false
      controller.closeAll()
    },
    [controller],
    'effect',
  )

  return controller
}
