import { useMemo, useRef } from 'react'
import { useOverlayController } from '../overlay/useOverlayController'
import { useStrictUnmountCleanup } from '../overlay/use-strict-mount-cleanup'
import { useTsukiTheme } from '../theme/theme'
import { createBoundToastController } from './imperative'
import type { ToastController } from './types'

/** Returns an imperative Toast controller bound to the nearest TsukiProvider Root. */
export function useToast(): ToastController {
  const overlayController = useOverlayController(false)
  const theme = useTsukiTheme()
  const durationRef = useRef(theme.components.Toast.animationDuration)
  durationRef.current = theme.components.Toast.animationDuration
  const requestsRef = useRef(new Map())
  const nextIdRef = useRef(1)
  const activeRef = useRef(true)

  const controller = useMemo(
    () =>
      createBoundToastController(
        () => (activeRef.current ? overlayController : null),
        requestsRef.current,
        () => nextIdRef.current++,
        () => activeRef.current,
        'Cannot show a Toast from an unmounted useToast() owner.',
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
