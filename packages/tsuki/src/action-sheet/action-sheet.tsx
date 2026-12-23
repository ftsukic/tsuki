import { useCallback, useContext, useMemo, useRef, useState } from 'react'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { OverlayPortal } from '../overlay/overlay-portal'
import { createPopupTransition } from '../overlay/transition/presets'
import { PopupContent } from '../popup/popup-content'
import { PopupMask } from '../popup/popup-mask'
import { cn } from '../style/cn'
import { useTsukiTheme } from '../theme/theme'
import { ActionSheetContent } from './action-sheet-content'
import type { ActionSheetAction, ActionSheetProps } from './types'

export function ActionSheet({
  visible,
  defaultVisible = false,
  onVisibleChange,
  afterOpen,
  afterClose,
  closeOnBack = true,
  initialFocusRef,
  returnFocusRef,
  title,
  description,
  actions = [],
  loadingSize,
  cancelText = 'Cancel',
  children,
  closeOnSelect = true,
  closeOnPressOverlay = true,
  safeAreaInsetBottom = true,
  safeAreaPlacement = 'content',
  className,
  classNames,
  style,
  styles,
  testID,
  ...viewProps
}: ActionSheetProps) {
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const [confirming, setConfirming] = useState(false)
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
  const handleClose = useCallback(() => requestVisible(false), [requestVisible])
  const handleOverlayPress = useCallback(() => {
    if (!confirming && closeOnPressOverlay) requestVisible(false)
  }, [closeOnPressOverlay, confirming, requestVisible])
  const handleActionPress = useCallback(
    (action: ActionSheetAction, index: number) => {
      action.onPress?.(action, index)
      if (closeOnSelect) requestVisible(false)
    },
    [closeOnSelect, requestVisible],
  )

  const transition = useMemo(
    () => createPopupTransition('bottom', theme.components.ActionSheet.animationDuration),
    [theme.components.ActionSheet.animationDuration],
  )
  const accessibility = useMemo(
    () => ({
      mode: 'modal' as const,
      initialFocusRef,
      returnFocusRef,
    }),
    [initialFocusRef, returnFocusRef],
  )

  return (
    <OverlayPortal
      accessibility={accessibility}
      backBehavior={closeOnBack && !confirming ? 'dismiss' : 'consume'}
      mask={
        <PopupMask
          classNames={classNames}
          onPress={handleOverlayPress}
          style={styles?.mask}
          testID={testID ? `${testID}-mask` : 'action-sheet-mask'}
        />
      }
      onBack={closeOnBack && !confirming ? handleClose : undefined}
      onEntered={afterOpen}
      onExited={afterClose}
      transition={transition}
      visible={isVisible}
    >
      <PopupContent
        bottomSafeAreaInset={safeAreaInsets?.bottom ?? 0}
        className={cn('bg-tsuki-actionsheet-background rounded-t-tsuki-actionsheet', className)}
        classNames={classNames}
        closeable={false}
        keyboardAvoiding={false}
        onClose={handleClose}
        position="bottom"
        round
        safeAreaInsetBottom={safeAreaInsetBottom}
        safeAreaPlacement={safeAreaPlacement}
        safeAreaInsetTop={false}
        scrollable={false}
        style={style}
        styles={styles}
        testID={testID}
        topSafeAreaInset={safeAreaInsets?.top ?? 0}
      >
        <ActionSheetContent
          title={title}
          description={description}
          actions={actions}
          loadingSize={loadingSize}
          cancelText={cancelText}
          classNames={classNames}
          styles={styles}
          testID={testID}
          onActionPress={handleActionPress}
          onCancelPress={handleClose}
          onConfirmationComplete={() => requestVisible(false)}
          onConfirmingChange={setConfirming}
          visible={isVisible}
          {...viewProps}
        >
          {children}
        </ActionSheetContent>
      </PopupContent>
    </OverlayPortal>
  )
}
