import { useMemo, useRef } from 'react'
import { useOverlayController } from '../overlay/useOverlayController'
import { useStrictUnmountCleanup } from '../overlay/use-strict-mount-cleanup'
import { useTsukiTheme } from '../theme/theme'
import { createBoundNotifyController } from './imperative'
import type { NotifyController } from './types'

/** Returns an imperative Notify controller bound to the nearest TsukiProvider Root. */
export function useNotify(): NotifyController {
  const overlayController = useOverlayController(false)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.Notify.animationDuration)
  durationRef.current = theme.components.Notify.animationDuration
  const requestsRef = useRef(new Map())
  const nextIdRef = useRef(1)
  const activeRef = useRef(true)

  const controller = useMemo(
    () =>
      createBoundNotifyController(
        () => (activeRef.current ? overlayController : null),
        requestsRef.current,
        () => nextIdRef.current++,
        () => activeRef.current,
        'Cannot show a Notify from an unmounted useNotify() owner.',
        () => durationRef.current,
      ),
    [overlayController],
  )

  useStrictUnmountCleanup(
    () => {
      activeRef.current = false
      controller.clear()
    },
    [controller],
    'effect',
  )

  return controller
}
