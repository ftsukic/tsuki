import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import type { View } from 'react-native'
import { OverlayPortal } from '../overlay/overlay-portal'
import { useTsukiTheme } from '../theme/theme'
import { NotifyContent } from './notify-content'
import { createNotifyTransition } from './style'
import type { NotifyProps } from './types'

export const Notify = forwardRef<ComponentRef<typeof View>, NotifyProps>(function Notify(
  {
    visible,
    defaultVisible = false,
    onVisibleChange,
    afterOpen,
    afterClose,
    duration,
    ...contentProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const controlled = visible !== undefined
  const isVisible = controlled ? visible : uncontrolledVisible
  const visibleRef = useRef(isVisible)
  visibleRef.current = isVisible
  const content = contentProps.children !== undefined ? contentProps.children : contentProps.message

  const requestVisible = useCallback(
    (nextVisible: boolean) => {
      if (visibleRef.current === nextVisible) return
      if (!controlled) {
        visibleRef.current = nextVisible
        setUncontrolledVisible(nextVisible)
      }
      onVisibleChange?.(nextVisible)
    },
    [controlled, onVisibleChange],
  )
  const close = useCallback(() => requestVisible(false), [requestVisible])
  const resolvedDuration = duration ?? theme.components.Notify.duration
  const transition = useMemo(
    () => createNotifyTransition(theme.components.Notify.animationDuration),
    [theme.components.Notify.animationDuration],
  )

  useEffect(() => {
    if (!isVisible || !Number.isFinite(resolvedDuration) || resolvedDuration <= 0) return
    const timer = setTimeout(close, resolvedDuration)
    return () => clearTimeout(timer)
  }, [close, content, isVisible, resolvedDuration])

  return (
    <OverlayPortal
      accessibility={{ mode: 'non-modal' }}
      backBehavior="passthrough"
      onEntered={afterOpen}
      onExited={afterClose}
      transition={transition}
      visible={isVisible}
    >
      <NotifyContent {...contentProps} ref={ref} onCloseRequest={close} />
    </OverlayPortal>
  )
})

Notify.displayName = 'Notify'
