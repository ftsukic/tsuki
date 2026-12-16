import {
  createElement,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentProps } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import type {
  AccessibilityActionEvent,
  GestureResponderEvent,
  PressableProps,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { createMotionSpringOnUI, scaleDuration, scaleSpringConfig } from '../motion/animation'
import { useMotionConfig } from '../motion/useMotionConfig'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import {
  FLOATING_PANEL_VELOCITY_PROJECTION,
  clampHeight,
  dampHeight,
  getAdjacentAnchor,
  getNearestAnchor,
  normalizeAnchors,
} from './anchors'
import {
  FLOATING_PANEL_CLASS_NAMES,
  FLOATING_PANEL_SPRING,
  floatingPanelEase,
  getFloatingPanelContainerStyle,
} from './style'
import type { FloatingPanelProps, FloatingPanelRef } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function resolveHeight(
  value: number | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return clampHeight(fallback, min, max)
  }
  return clampHeight(value, min, max)
}

export const FloatingPanel = forwardRef<FloatingPanelRef, FloatingPanelProps>(
  function FloatingPanel(
    {
      children,
      header,
      height,
      defaultHeight,
      visible,
      onVisibleChange,
      onRequestClose,
      overlay = false,
      closeOnPressOverlay = false,
      onPressOverlay,
      anchors,
      placement = 'bottom',
      bottomOffset = 0,
      safeAreaInsetBottom = true,
      safeAreaInsetTop = false,
      draggable = true,
      magnetic = true,
      contentDraggable = false,
      onHeightChange,
      onHeightChangeEnd,
      className,
      classNames,
      style,
      styles,
      testID,
      ...viewProps
    },
    ref,
  ) {
    const theme = useTsukiTheme()
    const tokens = theme.components.FloatingPanel
    const { height: windowHeight } = useWindowDimensions()
    const safeAreaInsets = useContext(SafeAreaInsetsContext)
    const { shouldAnimate, durationScale } = useMotionConfig()
    const borderRadius = nonNegativeOr(tokens.borderRadius, 16)
    const headerHeight = positiveOr(tokens.headerHeight, 28)
    const barWidth = positiveOr(tokens.barWidth, 36)
    const barHeight = positiveOr(tokens.barHeight, 4)
    const animationDuration = nonNegativeOr(tokens.animationDuration, 240)
    const springConfig = useMemo(
      () => scaleSpringConfig(FLOATING_PANEL_SPRING, durationScale),
      [durationScale],
    )
    const normalizedAnchors = useMemo(
      () => normalizeAnchors(anchors, windowHeight),
      [anchors, windowHeight],
    )
    const minHeight = normalizedAnchors[0]
    const maxHeight = normalizedAnchors[normalizedAnchors.length - 1]
    const initialHeight = resolveHeight(height, defaultHeight ?? minHeight, minHeight, maxHeight)
    const effectiveBottomOffset =
      placement === 'bottom'
        ? Math.max(
            0,
            typeof bottomOffset === 'number' && Number.isFinite(bottomOffset) ? bottomOffset : 0,
          )
        : 0
    const bottomInset =
      placement === 'bottom' && safeAreaInsetBottom ? Math.max(0, safeAreaInsets?.bottom ?? 0) : 0
    const topInset =
      placement === 'top' && safeAreaInsetTop ? Math.max(0, safeAreaInsets?.top ?? 0) : 0

    const [currentHeight, setCurrentHeight] = useState(initialHeight)
    const [controlledCommitVersion, setControlledCommitVersion] = useState(0)
    const mountedRef = useRef(true)
    const draggingRef = useRef(false)
    const currentHeightRef = useRef(initialHeight)
    const heightValue = useSharedValue(initialHeight)
    const startHeightValue = useSharedValue(initialHeight)
    const draggingValue = useSharedValue(false)
    const onHeightChangeRef = useRef(onHeightChange)
    const onHeightChangeEndRef = useRef(onHeightChangeEnd)
    const onVisibleChangeRef = useRef(onVisibleChange)
    const onRequestCloseRef = useRef(onRequestClose)
    const onPressOverlayRef = useRef(onPressOverlay)
    const closeOnPressOverlayRef = useRef(closeOnPressOverlay)
    const heightPropRef = useRef(height)
    const draggableRef = useRef(draggable)
    const shouldAnimateRef = useRef(shouldAnimate)
    const springConfigRef = useRef(springConfig)
    const animationDurationRef = useRef(animationDuration)
    const durationScaleRef = useRef(durationScale)
    const configRef = useRef({
      anchors: normalizedAnchors,
      minHeight,
      maxHeight,
      placement,
      magnetic,
    })
    const previousPropsRef = useRef({
      initialized: false,
      height,
      minHeight,
      maxHeight,
      placement,
    })

    onHeightChangeRef.current = onHeightChange
    onHeightChangeEndRef.current = onHeightChangeEnd
    onVisibleChangeRef.current = onVisibleChange
    onRequestCloseRef.current = onRequestClose
    onPressOverlayRef.current = onPressOverlay
    closeOnPressOverlayRef.current = closeOnPressOverlay
    heightPropRef.current = height
    draggableRef.current = draggable
    shouldAnimateRef.current = shouldAnimate
    springConfigRef.current = springConfig
    animationDurationRef.current = animationDuration
    durationScaleRef.current = durationScale
    configRef.current = {
      anchors: normalizedAnchors,
      minHeight,
      maxHeight,
      placement,
      magnetic,
    }

    useEffect(() => {
      mountedRef.current = true
      return () => {
        mountedRef.current = false
      }
    }, [])

    const setVisualHeight = useCallback((nextHeight: number, notify: boolean) => {
      const previous = currentHeightRef.current
      currentHeightRef.current = nextHeight
      setCurrentHeight((value) => (Object.is(value, nextHeight) ? value : nextHeight))
      if (notify && !Object.is(previous, nextHeight)) {
        onHeightChangeRef.current?.(nextHeight)
      }
    }, [])

    useLayoutEffect(() => {
      const previous = previousPropsRef.current
      const heightChanged = !Object.is(previous.height, height)
      const boundsChanged =
        previous.minHeight !== minHeight ||
        previous.maxHeight !== maxHeight ||
        previous.placement !== placement
      previous.height = height
      previous.minHeight = minHeight
      previous.maxHeight = maxHeight
      previous.placement = placement
      if (draggingRef.current) return
      const nextHeight = resolveHeight(height, currentHeightRef.current, minHeight, maxHeight)
      if (!previous.initialized) {
        previous.initialized = true
        if (!Object.is(nextHeight, currentHeightRef.current)) {
          setVisualHeight(nextHeight, false)
          heightValue.set(nextHeight)
        }
        return
      }
      if ((!heightChanged && !boundsChanged) || Object.is(nextHeight, currentHeightRef.current)) {
        return
      }
      setVisualHeight(nextHeight, false)
      cancelAnimation(heightValue)
      const duration = scaleDuration(animationDurationRef.current, durationScaleRef.current)
      if (shouldAnimate && heightChanged && duration > 0) {
        heightValue.set(
          withTiming(nextHeight, {
            duration,
            easing: floatingPanelEase,
            reduceMotion: ReduceMotion.Never,
          }),
        )
        return
      }
      heightValue.set(nextHeight)
    }, [height, heightValue, maxHeight, minHeight, placement, setVisualHeight, shouldAnimate])

    useLayoutEffect(() => {
      if (controlledCommitVersion === 0) return
      const controlledHeight = heightPropRef.current
      if (controlledHeight === undefined || draggingRef.current) return
      const config = configRef.current
      const nextHeight = resolveHeight(
        controlledHeight,
        currentHeightRef.current,
        config.minHeight,
        config.maxHeight,
      )
      if (Object.is(nextHeight, currentHeightRef.current)) return
      setVisualHeight(nextHeight, false)
      cancelAnimation(heightValue)
      heightValue.set(nextHeight)
    }, [controlledCommitVersion, heightValue, setVisualHeight])

    const applyDragHeight = useCallback(
      (nextHeight: number) => {
        if (!mountedRef.current) return
        if (Math.abs(currentHeightRef.current - nextHeight) < 1e-6) return
        setVisualHeight(nextHeight, true)
      },
      [setVisualHeight],
    )

    const handleDragStart = useCallback(() => {
      if (!mountedRef.current) return
      draggingRef.current = true
    }, [])

    const commitSettle = useCallback(
      (startHeight: number, visualHeight: number, velocityY: number, success: boolean) => {
        if (!mountedRef.current) return
        draggingRef.current = false
        const config = configRef.current
        const direction = config.placement === 'top' ? 1 : -1
        const heightVelocity = velocityY * direction
        let target: number
        if (success && config.magnetic) {
          const projected = visualHeight + heightVelocity * FLOATING_PANEL_VELOCITY_PROJECTION
          target = getNearestAnchor(config.anchors, projected)
        } else {
          target = clampHeight(visualHeight, config.minHeight, config.maxHeight)
        }
        const previous = currentHeightRef.current
        const changedDuringDrag =
          Math.abs(visualHeight - startHeight) > 1e-6 || Math.abs(previous - startHeight) > 1e-6
        currentHeightRef.current = target
        setCurrentHeight((value) => (Object.is(value, target) ? value : target))
        if (!Object.is(previous, target)) {
          onHeightChangeRef.current?.(target)
        }
        cancelAnimation(heightValue)
        if (shouldAnimateRef.current) {
          heightValue.set(createMotionSpringOnUI(target, springConfigRef.current, true))
        } else {
          heightValue.set(target)
        }
        if (changedDuringDrag || !Object.is(target, startHeight)) {
          onHeightChangeEndRef.current?.(target)
        }
        if (heightPropRef.current !== undefined) {
          setControlledCommitVersion((version) => version + 1)
        }
      },
      [heightValue],
    )

    const setHeight = useCallback(
      (nextHeight: number, options?: { immediate?: boolean }) => {
        if (!mountedRef.current) return
        const config = configRef.current
        const target = resolveHeight(
          nextHeight,
          currentHeightRef.current,
          config.minHeight,
          config.maxHeight,
        )
        const previous = currentHeightRef.current
        const changed = !Object.is(previous, target)
        currentHeightRef.current = target
        if (changed) {
          setCurrentHeight((value) => (Object.is(value, target) ? value : target))
          onHeightChangeRef.current?.(target)
          onHeightChangeEndRef.current?.(target)
        }
        cancelAnimation(heightValue)
        const immediate = options?.immediate ?? false
        const duration = scaleDuration(animationDurationRef.current, durationScaleRef.current)
        if (immediate || !shouldAnimateRef.current || duration <= 0) {
          heightValue.set(target)
        } else {
          heightValue.set(
            withTiming(target, {
              duration,
              easing: floatingPanelEase,
              reduceMotion: ReduceMotion.Never,
            }),
          )
        }
        if (heightPropRef.current !== undefined) {
          setControlledCommitVersion((version) => version + 1)
        }
      },
      [heightValue],
    )

    useImperativeHandle(ref, () => ({ setHeight }), [setHeight])

    const handleAccessibilityAction = useCallback(
      (event: AccessibilityActionEvent) => {
        if (!draggableRef.current) return
        const actionName = event.nativeEvent.actionName
        if (actionName !== 'increment' && actionName !== 'decrement') return
        const config = configRef.current
        const current = clampHeight(currentHeightRef.current, config.minHeight, config.maxHeight)
        const target = getAdjacentAnchor(
          config.anchors,
          current,
          actionName === 'increment' ? 1 : -1,
        )
        if (Object.is(target, currentHeightRef.current)) return
        setHeight(target)
      },
      [setHeight],
    )

    const handleOverlayPress = useCallback((event: GestureResponderEvent) => {
      onPressOverlayRef.current?.(event)
      if (!closeOnPressOverlayRef.current) return
      if (onRequestCloseRef.current) onRequestCloseRef.current()
      else onVisibleChangeRef.current?.(false)
    }, [])

    const gestures = useMemo(() => {
      const makePan = (enabled: boolean, gestureId: string) => {
        const direction = placement === 'top' ? 1 : -1
        const updateHeight = (translationY: number) => {
          'worklet'
          const rawHeight = startHeightValue.get() + translationY * direction
          return dampHeight(rawHeight, minHeight, maxHeight)
        }
        return Gesture.Pan()
          .enabled(enabled)
          .activeOffsetY([-4, 4])
          .withTestId(gestureId)
          .onStart(() => {
            'worklet'
            if (!enabled) return
            cancelAnimation(heightValue)
            draggingValue.set(true)
            startHeightValue.set(heightValue.get())
            scheduleOnRN(handleDragStart)
          })
          .onUpdate((event) => {
            'worklet'
            if (!enabled || !draggingValue.get()) return
            const nextHeight = updateHeight(event.translationY)
            if (Math.abs(heightValue.get() - nextHeight) > 1e-6) {
              heightValue.set(nextHeight)
              scheduleOnRN(applyDragHeight, nextHeight)
            }
          })
          .onEnd((event, success) => {
            'worklet'
            if (!enabled || !draggingValue.get()) return
            draggingValue.set(false)
            const finalHeight = updateHeight(event.translationY)
            if (Math.abs(heightValue.get() - finalHeight) > 1e-6) {
              heightValue.set(finalHeight)
            }
            scheduleOnRN(
              commitSettle,
              startHeightValue.get(),
              finalHeight,
              event.velocityY,
              success,
            )
          })
          .onFinalize(() => {
            'worklet'
            if (!enabled || !draggingValue.get()) return
            draggingValue.set(false)
            scheduleOnRN(commitSettle, startHeightValue.get(), heightValue.get(), 0, false)
          })
      }
      return {
        headerPan: makePan(draggable, `${testID ?? 'floating-panel'}-pan`),
        contentPan:
          draggable && contentDraggable
            ? makePan(true, `${testID ?? 'floating-panel'}-content-pan`)
            : null,
      }
    }, [
      applyDragHeight,
      commitSettle,
      contentDraggable,
      draggable,
      draggingValue,
      handleDragStart,
      heightValue,
      maxHeight,
      minHeight,
      placement,
      startHeightValue,
      testID,
    ])

    const animatedRootStyle = useAnimatedStyle(() => ({ height: heightValue.get() }))

    if (visible === false) return null

    const isDefaultHandle = header === undefined || header === null
    const handleAccessible = isDefaultHandle && draggable
    const rootClassName = semanticClassName(
      classNames,
      'root',
      FLOATING_PANEL_CLASS_NAMES.root,
      className,
    )
    const containerClassName = semanticClassName(
      classNames,
      'container',
      FLOATING_PANEL_CLASS_NAMES.container,
    )
    const headerClassName = semanticClassName(
      classNames,
      'header',
      FLOATING_PANEL_CLASS_NAMES.header,
    )
    const barClassName = semanticClassName(classNames, 'bar', FLOATING_PANEL_CLASS_NAMES.bar)
    const contentClassName = semanticClassName(
      classNames,
      'content',
      FLOATING_PANEL_CLASS_NAMES.content,
    )

    const borderWidth = StyleSheet.hairlineWidth
    const containerStyle = getFloatingPanelContainerStyle(placement, effectiveBottomOffset)
    const rootBaseStyle: ViewStyle = {
      backgroundColor: theme.semantic.colorSurfaceElevated,
      overflow: 'hidden',
      flexDirection: 'column',
      ...(placement === 'bottom'
        ? {
            borderTopLeftRadius: borderRadius,
            borderTopRightRadius: borderRadius,
            borderTopWidth: borderWidth,
            borderTopColor: theme.semantic.colorBorder,
          }
        : {
            borderBottomLeftRadius: borderRadius,
            borderBottomRightRadius: borderRadius,
            borderBottomWidth: borderWidth,
            borderBottomColor: theme.semantic.colorBorder,
          }),
    }
    const headerBaseStyle: ViewStyle = {
      height: headerHeight,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }
    const barBaseStyle: ViewStyle = {
      width: barWidth,
      height: barHeight,
      borderRadius: barHeight / 2,
      backgroundColor: theme.semantic.colorFillStrong,
    }
    const contentBaseStyle: ViewStyle = {
      flex: 1,
      minHeight: 0,
      paddingTop: topInset,
      paddingBottom: bottomInset,
    }

    const barNode = createElement(View, {
      key: 'bar',
      accessible: false,
      pointerEvents: 'none',
      className: barClassName,
      testID: testID ? `${testID}-bar` : undefined,
      style: [barBaseStyle, styles?.bar],
    } as ViewProps & { className?: string })
    const headerContent = isDefaultHandle ? barNode : renderTextContent(header)
    const headerView = createElement(
      View,
      {
        key: 'header',
        accessible: handleAccessible ? true : undefined,
        accessibilityRole: handleAccessible ? 'adjustable' : undefined,
        accessibilityLabel: handleAccessible ? '调整高度' : undefined,
        accessibilityValue: handleAccessible
          ? {
              min: minHeight,
              max: maxHeight,
              now: clampHeight(currentHeight, minHeight, maxHeight),
            }
          : undefined,
        accessibilityActions: handleAccessible
          ? [
              { name: 'increment', label: '展开' },
              { name: 'decrement', label: '收起' },
            ]
          : undefined,
        onAccessibilityAction: handleAccessible ? handleAccessibilityAction : undefined,
        className: headerClassName,
        testID: testID ? `${testID}-header` : undefined,
        style: [headerBaseStyle, styles?.header],
      } as ViewProps & { className?: string },
      headerContent,
    )
    const headerNode = draggable
      ? createElement(
          GestureDetector,
          { key: 'header-gesture', gesture: gestures.headerPan },
          headerView,
        )
      : headerView

    const contentNode = createElement(
      View,
      {
        key: 'content',
        className: contentClassName,
        testID: testID ? `${testID}-content` : undefined,
        style: [contentBaseStyle, styles?.content],
      } as ViewProps & { className?: string },
      renderTextContent(children),
    )
    const contentWithGesture = gestures.contentPan
      ? createElement(
          GestureDetector,
          { key: 'content-gesture', gesture: gestures.contentPan },
          contentNode,
        )
      : contentNode

    const rootNode = createElement(
      Animated.View,
      {
        ...viewProps,
        testID,
        className: rootClassName,
        style: [rootBaseStyle, styles?.root, style, animatedRootStyle],
      } as ComponentProps<typeof Animated.View> & { className?: string },
      ...(placement === 'bottom'
        ? [headerNode, contentWithGesture]
        : [contentWithGesture, headerNode]),
    )

    const containerNode = createElement(
      View,
      {
        className: containerClassName,
        testID: testID ? `${testID}-container` : undefined,
        style: [containerStyle, styles?.container],
      } as ViewProps & { className?: string },
      rootNode,
    )

    const overlayNode = overlay
      ? createElement(Pressable, {
          accessible: false,
          testID: `${testID ?? 'floating-panel'}-overlay`,
          onPress: handleOverlayPress,
          style: [
            StyleSheet.absoluteFill,
            {
              bottom: effectiveBottomOffset,
              backgroundColor: theme.semantic.colorOverlay,
            },
          ],
        } as PressableProps)
      : null

    return createElement(
      View,
      {
        pointerEvents: 'box-none',
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        },
      } as ViewProps,
      overlayNode,
      containerNode,
    )
  },
)

FloatingPanel.displayName = 'FloatingPanel'
