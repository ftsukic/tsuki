import {
  createElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode, RefAttributes } from 'react'
import type { LayoutChangeEvent, PressableProps, ViewProps, ViewStyle } from 'react-native'
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View as NativeView,
  useWindowDimensions,
} from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { OverlayPortal } from '../overlay/overlay-portal'
import { createPopupTransition } from '../overlay/transition/presets'
import { useOverlayTransitionContext } from '../overlay/transition/transition-context'
import { createTransitionStyle } from '../overlay/transition/transition-style'
import { MOTION_PRESETS } from '../motion/presets'
import { Icon } from '../icon'
import { measureViewInWindow } from '../floating/measure'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import {
  getPopupContainerStyle,
  getPopupKeyboardOverlap,
  getPopupRoundClass,
  getPopupSafeAreaInset,
  getPopupTopSafeAreaInset,
  getPopupWrapperStyle,
  popupLayoutStyles,
} from './style'
import type { PopupHostFrame } from './style'
import { PopupMask } from './popup-mask'
import { resolveSwipeExitTarget } from './swipe'
import { usePopupSwipe } from './usePopupSwipe'
import type { PopupPosition, PopupSwipeDirection, PopupSwiperProps } from './types'

function getSwipeExitPreset(direction: PopupSwipeDirection) {
  switch (direction) {
    case 'bottom':
      return 'slide-up'
    case 'top':
      return 'slide-down'
    case 'left':
      return 'slide-right'
    case 'right':
      return 'slide-left'
  }
}

function getHandleAreaStyle(position: PopupPosition): ViewStyle {
  const horizontal = position === 'left' || position === 'right'
  if (!horizontal) {
    return {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      width: '100%',
    }
  }

  return {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: 28,
    zIndex: 5,
    ...(position === 'left' ? { bottom: 0, right: 0, top: 0 } : { bottom: 0, left: 0, top: 0 }),
  }
}

function getHandleStyle(position: PopupPosition): ViewStyle {
  const vertical = position === 'left' || position === 'right'
  return {
    backgroundColor: 'rgba(128, 128, 128, 0.7)',
    borderRadius: 2,
    height: vertical ? 32 : 4,
    width: vertical ? 4 : 32,
  }
}

interface PopupSwiperContentProps {
  position: PopupPosition
  round: boolean
  scrollable: boolean
  closeable: boolean
  closeIcon?: ReactNode
  onClose: () => void
  keyboardAvoiding: boolean
  safeAreaInsetTop: boolean
  safeAreaInsetBottom: boolean
  topSafeAreaInset: number
  bottomSafeAreaInset: number
  className?: string
  classNames?: PopupSwiperProps['classNames']
  style?: PopupSwiperProps['style']
  styles?: PopupSwiperProps['styles']
  testID?: string
  children: PopupSwiperProps['children']
  visible: boolean
  allowSwipeDirections?: PopupSwiperProps['allowSwipeDirections']
  exitDirection?: PopupSwipeDirection
  distanceToClose: number
  speedToClose: number
  resistance: number
  swipeEnabled: boolean
  dragArea: NonNullable<PopupSwiperProps['dragArea']>
  showHandle: boolean
  onSwipeCommit: (direction: PopupSwipeDirection) => void
}

function PopupSwiperContent({
  position,
  round,
  scrollable,
  closeable,
  closeIcon,
  onClose,
  keyboardAvoiding,
  safeAreaInsetTop,
  safeAreaInsetBottom,
  topSafeAreaInset,
  bottomSafeAreaInset,
  className,
  classNames,
  style,
  styles,
  testID,
  children,
  visible,
  allowSwipeDirections,
  exitDirection,
  distanceToClose,
  speedToClose,
  resistance,
  swipeEnabled,
  dragArea,
  showHandle,
  onSwipeCommit,
}: PopupSwiperContentProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions()
  const transitionContext = useOverlayTransitionContext()
  const fallbackProgress = useSharedValue(1)
  const contentProgress = transitionContext?.contentProgress ?? fallbackProgress
  const stage = transitionContext?.stage ?? 'enter'
  const panelWidth = useSharedValue(0)
  const panelHeight = useSharedValue(0)
  const reportContentSize = transitionContext?.reportContentSize
  const setLocalContentTarget = transitionContext?.setLocalContentTarget
  const rootRef = useRef<NativeView>(null)
  const measureGenRef = useRef(0)
  const [hostFrame, setHostFrame] = useState<PopupHostFrame>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  })
  const [availableSize, setAvailableSize] = useState({ width: 0, height: 0 })
  const [keyboardScreenY, setKeyboardScreenY] = useState<number | null>(null)
  const swipe = usePopupSwipe({
    position,
    visible,
    stage,
    allowSwipeDirections,
    exitDirection,
    distanceToClose,
    speedToClose,
    resistance,
    swipeEnabled,
    scrollable,
    dragArea,
    panelWidth,
    panelHeight,
    maskDragProgress: transitionContext?.maskDragProgress,
    onSwipeCommit,
  })
  const transition = useMemo(() => createPopupTransition(position), [position])
  const defaultPreset = MOTION_PRESETS[transition.content!.preset]
  const enterPreset = defaultPreset
  const exitPreset = exitDirection
    ? MOTION_PRESETS[getSwipeExitPreset(exitDirection)]
    : defaultPreset
  const { activeExitDirCode, dragX, dragY, releaseX, releaseY } = swipe
  const animatedStyle = useAnimatedStyle(() => {
    const width = panelWidth.get() || windowWidth
    const height = panelHeight.get() || windowHeight
    const progress = contentProgress.get()

    if (stage === 'enter') {
      const base = createTransitionStyle(progress, enterPreset, width, height, 'enter')
      return {
        ...base,
        transform: [
          ...(base.transform ?? []),
          { translateX: dragX.get() },
          { translateY: dragY.get() },
        ],
      }
    }

    const exitCode = activeExitDirCode.get()
    if (exitCode !== 0) {
      const direction: PopupSwipeDirection =
        exitCode === 1 ? 'top' : exitCode === 2 ? 'bottom' : exitCode === 3 ? 'left' : 'right'
      const exitWidth = position === 'center' ? (windowWidth + width) / 2 : width
      const exitHeight = position === 'center' ? (windowHeight + height) / 2 : height
      const target = resolveSwipeExitTarget(direction, exitWidth, exitHeight)
      const exitProgress = 1 - progress
      return {
        transform: [
          { translateX: releaseX.get() + (target.x - releaseX.get()) * exitProgress },
          { translateY: releaseY.get() + (target.y - releaseY.get()) * exitProgress },
        ],
      }
    }

    return createTransitionStyle(progress, exitPreset, width, height, 'exit')
  })

  useLayoutEffect(() => {
    setLocalContentTarget?.(true)
    return () => setLocalContentTarget?.(false)
  }, [setLocalContentTarget])

  useEffect(() => {
    if (!keyboardAvoiding) {
      setKeyboardScreenY(null)
      return
    }

    const currentKeyboard = Keyboard.metrics()
    setKeyboardScreenY(currentKeyboard?.screenY ?? null)
    const onKeyboardFrame = (event: { endCoordinates: { height: number; screenY: number } }) => {
      setKeyboardScreenY(event.endCoordinates.height > 0 ? event.endCoordinates.screenY : null)
    }
    const onKeyboardHide = () => setKeyboardScreenY(null)
    const subscriptions =
      Platform.OS === 'ios'
        ? [
            Keyboard.addListener('keyboardWillChangeFrame', onKeyboardFrame),
            Keyboard.addListener('keyboardWillHide', onKeyboardHide),
          ]
        : [
            Keyboard.addListener('keyboardDidShow', onKeyboardFrame),
            Keyboard.addListener('keyboardDidHide', onKeyboardHide),
          ]

    return () => subscriptions.forEach((subscription) => subscription.remove())
  }, [keyboardAvoiding])

  const handleRootLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    const localFrame = { x: 0, y: 0, width, height }
    setHostFrame((current) =>
      current.x === localFrame.x &&
      current.y === localFrame.y &&
      current.width === localFrame.width &&
      current.height === localFrame.height
        ? current
        : localFrame,
    )

    const generation = ++measureGenRef.current
    void measureViewInWindow(rootRef.current).then((windowFrame) => {
      if (measureGenRef.current !== generation || !windowFrame) return
      setHostFrame((current) =>
        current.x === windowFrame.x &&
        current.y === windowFrame.y &&
        current.width === windowFrame.width &&
        current.height === windowFrame.height
          ? current
          : windowFrame,
      )
    })
  }, [])

  const handleAvailableLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setAvailableSize((current) =>
      current.width === width && current.height === height ? current : { width, height },
    )
  }, [])

  const handleContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout
      panelWidth.set(width)
      panelHeight.set(height)
      reportContentSize?.(width, height)
    },
    [panelHeight, panelWidth, reportContentSize],
  )

  const keyboardOverlap =
    keyboardAvoiding && Platform.OS !== 'ios'
      ? getPopupKeyboardOverlap(hostFrame, keyboardScreenY)
      : 0
  const keyboardVisible = keyboardAvoiding && keyboardScreenY !== null
  const topInset = safeAreaInsetTop ? getPopupTopSafeAreaInset(position, topSafeAreaInset) : 0
  const bottomInset = safeAreaInsetBottom
    ? getPopupSafeAreaInset(position, bottomSafeAreaInset, keyboardVisible)
    : 0
  const layoutWidth = availableSize.width || hostFrame.width
  const layoutHeight = availableSize.height || Math.max(0, hostFrame.height - keyboardOverlap)
  const rootTestID = testID ? `${testID}-root` : 'popup-root'
  const containerTestID = testID ? `${testID}-container` : 'popup-container'
  const body = scrollable ? (
    <GestureDetector gesture={swipe.scrollGesture!}>
      <Animated.ScrollView
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        onContentSizeChange={swipe.handleScrollContentSizeChange}
        onLayout={swipe.handleScrollLayout}
        onScroll={swipe.scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={popupLayoutStyles.scroll}
        testID={testID ? `${testID}-scroll` : undefined}
      >
        {children}
      </Animated.ScrollView>
    </GestureDetector>
  ) : (
    children
  )
  const handleArea =
    showHandle || dragArea === 'handle' ? (
      <NativeView
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="box-only"
        style={getHandleAreaStyle(position)}
        testID={testID ? `${testID}-handle-area` : undefined}
      >
        {showHandle
          ? createElement(NativeView, {
              accessible: false,
              accessibilityElementsHidden: true,
              className: classNames?.handle,
              importantForAccessibility: 'no-hide-descendants',
              style: [getHandleStyle(position), styles?.handle],
              testID: testID ? `${testID}-handle` : 'popup-swiper-handle',
            } as ViewProps)
          : null}
      </NativeView>
    ) : null
  const detectedHandle =
    dragArea === 'handle' && handleArea ? (
      <GestureDetector gesture={swipe.panGesture}>{handleArea}</GestureDetector>
    ) : (
      handleArea
    )
  const container = createElement(
    Animated.View,
    {
      className: semanticClassName(
        classNames,
        'container',
        ['overflow-hidden bg-tsuki-popup-background', getPopupRoundClass(position, round)],
        className,
      ),
      onLayout: handleContainerLayout,
      style: [
        popupLayoutStyles.container,
        getPopupContainerStyle(position, layoutWidth, layoutHeight),
        styles?.container,
        style,
        animatedStyle,
      ],
      testID: containerTestID,
    } as ViewProps & RefAttributes<NativeView>,
    topInset > 0
      ? createElement(NativeView, {
          accessibilityElementsHidden: true,
          importantForAccessibility: 'no-hide-descendants',
          style: [popupLayoutStyles.safeAreaSpacer, { height: topInset }],
          testID: testID ? `${testID}-safe-area-top` : undefined,
        } as ViewProps)
      : null,
    position === 'bottom' || position === 'center' ? detectedHandle : null,
    body,
    closeable
      ? createElement(
          Pressable,
          {
            accessibilityLabel: 'Close',
            accessibilityRole: 'button',
            className: 'absolute right-3 top-3 z-10 h-8 w-8 items-center justify-center',
            hitSlop: 8,
            onPress: onClose,
            testID: testID ? `${testID}-close` : 'popup-close',
          } as PressableProps,
          closeIcon ?? <Icon name="CloseOutlined" size={18} />,
        )
      : null,
    position === 'top' ? detectedHandle : null,
    bottomInset > 0
      ? createElement(NativeView, {
          accessibilityElementsHidden: true,
          importantForAccessibility: 'no-hide-descendants',
          style: [popupLayoutStyles.safeAreaSpacer, { height: bottomInset }],
          testID: testID ? `${testID}-safe-area` : undefined,
        } as ViewProps)
      : null,
    position === 'left' || position === 'right' ? detectedHandle : null,
  )
  const detectedContainer =
    dragArea === 'panel' ? (
      <GestureDetector gesture={swipe.panGesture}>{container}</GestureDetector>
    ) : (
      container
    )
  return createElement(
    NativeView,
    {
      className: semanticClassName(classNames, 'root', 'flex-1'),
      collapsable: false,
      onLayout: handleRootLayout,
      pointerEvents: 'box-none',
      ref: rootRef,
      style: [popupLayoutStyles.root, styles?.root],
      testID: rootTestID,
    } as ViewProps & RefAttributes<NativeView>,
    <KeyboardAvoidingView
      behavior={keyboardAvoiding && Platform.OS === 'ios' ? 'padding' : undefined}
      enabled={keyboardAvoiding && Platform.OS === 'ios'}
      pointerEvents="box-none"
      style={popupLayoutStyles.keyboardLayer}
    >
      {createElement(
        NativeView,
        {
          className: semanticClassName(classNames, 'wrapper', 'flex-1'),
          onLayout: handleAvailableLayout,
          pointerEvents: 'box-none',
          style: [
            popupLayoutStyles.wrapper,
            getPopupWrapperStyle(position, keyboardOverlap),
            styles?.wrapper,
          ],
          testID: testID ? `${testID}-wrapper` : undefined,
        } as ViewProps,
        detectedContainer,
      )}
    </KeyboardAvoidingView>,
  )
}

export function PopupSwiper({
  portalHost,
  visible,
  defaultVisible = false,
  onVisibleChange,
  afterOpen,
  afterClose,
  closeOnBack = true,
  initialFocusRef,
  returnFocusRef,
  position = 'center',
  round = false,
  overlay = true,
  closeOnPressOverlay = true,
  onPressOverlay,
  modal = true,
  scrollable = false,
  closeable = false,
  closeIcon,
  keyboardAvoiding = false,
  safeAreaInsetTop = false,
  safeAreaInsetBottom = false,
  className,
  classNames,
  style,
  styles,
  testID,
  children,
  allowSwipeDirections,
  exitDirection,
  distanceToClose = 0.3,
  speedToClose = 600,
  resistance = 0.75,
  swipeEnabled = true,
  dragArea = 'panel',
  showHandle = false,
  onSwipeClose,
}: PopupSwiperProps) {
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const isControlled = visible !== undefined
  const isVisible = isControlled ? visible : uncontrolledVisible
  const visibleRef = useRef(isVisible)
  visibleRef.current = isVisible

  const requestVisible = useCallback(
    (nextVisible: boolean) => {
      if (visibleRef.current === nextVisible) return
      if (!isControlled) {
        visibleRef.current = nextVisible
        setUncontrolledVisible(nextVisible)
      }
      onVisibleChange?.(nextVisible)
    },
    [isControlled, onVisibleChange],
  )
  const handleClose = useCallback(() => {
    requestVisible(false)
  }, [requestVisible])
  const handleOverlayPress = useCallback(() => {
    onPressOverlay?.()
    if (closeOnPressOverlay) requestVisible(false)
  }, [closeOnPressOverlay, onPressOverlay, requestVisible])
  const handleSwipeCommit = useCallback(
    (direction: PopupSwipeDirection) => {
      onSwipeClose?.(direction)
      requestVisible(false)
    },
    [onSwipeClose, requestVisible],
  )
  const transition = useMemo(
    () => createPopupTransition(position, theme.components.Popup.animationDuration),
    [position, theme.components.Popup.animationDuration],
  )
  const accessibility = useMemo(
    () => ({
      mode: modal ? ('modal' as const) : ('non-modal' as const),
      initialFocusRef,
      returnFocusRef,
    }),
    [initialFocusRef, modal, returnFocusRef],
  )

  return (
    <OverlayPortal
      accessibility={accessibility}
      backBehavior={closeOnBack ? 'dismiss' : 'consume'}
      host={portalHost}
      mask={
        overlay ? (
          <PopupMask
            classNames={classNames}
            onPress={handleOverlayPress}
            style={styles?.mask}
            testID={testID ? `${testID}-mask` : 'popup-mask'}
          />
        ) : undefined
      }
      onBack={closeOnBack ? handleClose : undefined}
      onEntered={afterOpen}
      onExited={afterClose}
      transition={transition}
      visible={isVisible}
    >
      <PopupSwiperContent
        allowSwipeDirections={allowSwipeDirections}
        bottomSafeAreaInset={safeAreaInsets?.bottom ?? 0}
        className={className}
        classNames={classNames}
        closeIcon={closeIcon}
        closeable={closeable}
        distanceToClose={distanceToClose}
        dragArea={dragArea}
        exitDirection={exitDirection}
        keyboardAvoiding={keyboardAvoiding}
        onClose={handleClose}
        onSwipeCommit={handleSwipeCommit}
        position={position}
        resistance={resistance}
        round={round}
        safeAreaInsetBottom={safeAreaInsetBottom}
        safeAreaInsetTop={safeAreaInsetTop}
        scrollable={scrollable}
        showHandle={showHandle}
        speedToClose={speedToClose}
        style={style}
        styles={styles}
        swipeEnabled={swipeEnabled}
        testID={testID}
        topSafeAreaInset={safeAreaInsets?.top ?? 0}
        visible={isVisible}
      >
        {children}
      </PopupSwiperContent>
    </OverlayPortal>
  )
}
