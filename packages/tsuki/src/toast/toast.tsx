import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { OverlayPortal } from '../overlay/overlay-portal'
import { createToastTransition } from '../overlay/transition/presets'
import { useTsukiTheme } from '../theme/theme'
import { ToastContent, ToastMask } from './toast-content'
import type { ToastProps } from './types'

export function Toast({
  visible,
  defaultVisible = false,
  onVisibleChange,
  afterOpen,
  afterClose,
  type = 'text',
  position = 'middle',
  duration,
  overlay = false,
  forbidClick = false,
  closeOnPress = false,
  closeOnPressOverlay = false,
  iconSize,
  closeOnBack,
  className,
  classNames,
  style,
  styles,
  testID,
  ...viewProps
}: ToastProps) {
  const theme = useTsukiTheme()
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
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
  const onBack = useCallback(() => close(), [close])
  const onPressOverlay = useCallback(() => {
    if (closeOnPressOverlay) close()
  }, [close, closeOnPressOverlay])
  const resolvedDuration = duration ?? (type === 'loading' ? 0 : theme.components.Toast.duration)
  const effectiveCloseOnBack = closeOnBack ?? forbidClick
  const transition = useMemo(
    () => createToastTransition(theme.components.Toast.animationDuration, position),
    [position, theme.components.Toast.animationDuration],
  )
  const mask = useMemo(
    () =>
      overlay || forbidClick ? (
        <ToastMask
          closeOnPressOverlay={closeOnPressOverlay}
          classNames={classNames}
          forbidClick={forbidClick}
          onPress={onPressOverlay}
          overlay={overlay}
          overlayColor={theme.semantic.colorOverlay}
          styles={styles}
          testID={testID ? `${testID}-mask` : undefined}
        />
      ) : undefined,
    [
      classNames,
      closeOnPressOverlay,
      forbidClick,
      onPressOverlay,
      overlay,
      styles,
      testID,
      theme.semantic.colorOverlay,
    ],
  )

  useEffect(() => {
    if (!isVisible || !Number.isFinite(resolvedDuration) || resolvedDuration <= 0) return
    const timer = setTimeout(close, resolvedDuration)
    return () => clearTimeout(timer)
  }, [close, isVisible, resolvedDuration, type, viewProps.message])

  return (
    <OverlayPortal
      accessibility={{ mode: 'non-modal' }}
      backBehavior={effectiveCloseOnBack ? 'dismiss' : 'passthrough'}
      mask={mask}
      onBack={effectiveCloseOnBack ? onBack : undefined}
      onEntered={afterOpen}
      onExited={afterClose}
      transition={transition}
      visible={isVisible}
    >
      <ToastContent
        {...viewProps}
        closeOnPress={closeOnPress}
        className={className}
        classNames={classNames}
        iconSize={iconSize}
        onPress={close}
        position={position}
        style={style}
        styles={styles}
        testID={testID}
        type={type}
      />
    </OverlayPortal>
  )
}
