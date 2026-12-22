import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { OverlayPortal } from '../overlay/overlay-portal'
import { createPopupTransition } from '../overlay/transition/presets'
import { useMotionConfig } from '../motion/useMotionConfig'
import { useMotionTimer } from '../motion/useMotionTimer'
import { useTsukiTheme } from '../theme/theme'
import { MessageContent } from './message-content'
import type { MessageProps } from './types'

export function Message({
  visible,
  defaultVisible = false,
  onVisibleChange,
  afterOpen,
  afterClose,
  type = 'info',
  message,
  icon,
  loadingSize,
  loadingType,
  topOffset,
  duration,
  allowFontScaling,
  className,
  classNames,
  style,
  styles,
  testID,
  ...viewProps
}: MessageProps) {
  const theme = useTsukiTheme()
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const { shouldAnimate } = useMotionConfig()
  const { schedule: scheduleClose, cancel: cancelClose } = useMotionTimer()
  const controlled = visible !== undefined
  const isVisible = controlled ? visible : uncontrolledVisible
  const visibleRef = useRef(isVisible)
  visibleRef.current = isVisible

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
  const closeRef = useRef(close)
  closeRef.current = close
  const closeStartedRef = useRef(false)
  const resolvedDuration = duration ?? (type === 'loading' ? 0 : theme.components.Message.duration)
  const transition = useMemo(
    () => createPopupTransition('top', theme.components.Message.animationDuration),
    [theme.components.Message.animationDuration],
  )

  useEffect(() => {
    if (isVisible) closeStartedRef.current = false
  }, [isVisible])

  useEffect(() => {
    if (!isVisible || !Number.isFinite(resolvedDuration) || resolvedDuration <= 0) {
      cancelClose()
      return
    }

    const closeOnce = () => {
      if (closeStartedRef.current) return
      closeStartedRef.current = true
      closeRef.current()
    }

    if (shouldAnimate) scheduleClose(resolvedDuration, closeOnce)
    const fallbackTimer = setTimeout(closeOnce, resolvedDuration)
    return () => {
      cancelClose()
      clearTimeout(fallbackTimer)
    }
  }, [cancelClose, isVisible, message, resolvedDuration, scheduleClose, shouldAnimate, type])

  return (
    <OverlayPortal
      accessibility={{ mode: 'non-modal' }}
      backBehavior="passthrough"
      onEntered={afterOpen}
      onExited={afterClose}
      transition={transition}
      visible={isVisible}
    >
      <MessageContent
        {...viewProps}
        allowFontScaling={allowFontScaling}
        className={className}
        classNames={classNames}
        icon={icon}
        loadingSize={loadingSize}
        loadingType={loadingType}
        message={message}
        style={style}
        styles={styles}
        testID={testID}
        topOffset={topOffset}
        type={type}
      />
    </OverlayPortal>
  )
}
