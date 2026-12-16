import {
  forwardRef,
  Children,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import type {
  ColorValue,
  GestureResponderEvent,
  LayoutChangeEvent,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'
import { useMotionConfig } from '../motion/useMotionConfig'
import { createMotionTimingOnUI } from '../motion/animation'
import { MOTION_EASING } from '../motion/easing'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme'
import { SwipeCellAction } from './swipe-cell-action'
import { SwipeCellGroupContext } from './context'
import { getSwipeCellActionBackgroundColor, getSwipeCellStyles, getSwipeCellTokens } from './style'
import type {
  SwipeCellActionItem,
  SwipeCellClassNames,
  SwipeCellProps,
  SwipeCellRef,
  SwipeCellSide,
  SwipeCellOpenStyleType,
  SwipeCellStyles,
} from './types'

const BOUNCE_BUFFER_WIDTH = 64

function animateSwipeCellOnUI(
  target: number,
  side: SwipeCellSide | null,
  duration: number,
  shouldAnimate: boolean,
  translateX: SharedValue<number>,
  animationGeneration: SharedValue<number>,
  openSideShared: SharedValue<number>,
  finishOpen: (side: SwipeCellSide) => void,
  finishClose: () => void,
) {
  'worklet'

  cancelAnimation(translateX)
  animationGeneration.value += 1
  const generation = animationGeneration.value
  translateX.value = createMotionTimingOnUI(
    target,
    { duration, easing: side ? MOTION_EASING.swipeOpen : MOTION_EASING.standard },
    shouldAnimate && duration > 0,
    (finished) => {
      'worklet'
      if (!finished || animationGeneration.value !== generation) return
      openSideShared.value = side === 'left' ? -1 : side === 'right' ? 1 : 0
      if (side) scheduleOnRN(finishOpen, side)
      else scheduleOnRN(finishClose)
    },
  )
}

function SwipeCellAnimatedAction({
  testID,
  side,
  index,
  count,
  translateX,
  widths,
  totalWidth,
  openStyleType,
  children,
  backgroundColor,
  onLayout,
}: {
  testID?: string
  side: SwipeCellSide
  index: number
  count: number
  translateX: SharedValue<number>
  widths: SharedValue<number[]>
  totalWidth: SharedValue<number>
  openStyleType: SwipeCellOpenStyleType
  children: ReactNode
  backgroundColor: ColorValue
  onLayout: (width: number) => void
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const measured = widths.value
    const total = totalWidth.value || measured.reduce((sum, value) => sum + value, 0)
    const tx = side === 'right' ? Math.min(0, translateX.value) : Math.max(0, translateX.value)
    let delta = 0
    let zIndex = 0
    if (side === 'right') {
      let prefix = 0
      for (let item = 0; item < index; item += 1) prefix += measured[item] ?? 0
      delta =
        openStyleType === 'layer'
          ? total > 0
            ? (tx + total) * (1 - prefix / total)
            : 0
          : tx + total
      zIndex = index + 1
    } else {
      let suffix = 0
      for (let item = index + 1; item < count; item += 1) suffix += measured[item] ?? 0
      delta =
        openStyleType === 'layer'
          ? total > 0
            ? (tx - total) * (1 - suffix / total)
            : 0
          : tx - total
      zIndex = count - index
    }
    return { zIndex, transform: [{ translateX: delta }] }
  })

  return (
    <Animated.View
      testID={testID}
      onLayout={(event) => onLayout(event.nativeEvent.layout.width)}
      style={[{ flexDirection: 'row', alignSelf: 'stretch' }, animatedStyle]}
    >
      <View
        testID={testID ? `${testID}-bounce-buffer` : undefined}
        pointerEvents="none"
        style={
          side === 'right'
            ? {
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: '100%',
                marginLeft: -1,
                width: BOUNCE_BUFFER_WIDTH,
                backgroundColor,
              }
            : {
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: '100%',
                marginRight: -1,
                width: BOUNCE_BUFFER_WIDTH,
                backgroundColor,
              }
        }
      />
      {children}
    </Animated.View>
  )
}

function viewClassProps(className?: string, style?: StyleProp<ViewStyle>) {
  return isHarmony() ? { style: [resolveClassName(className).view, style] } : { className, style }
}

function isVisibleAction(action: ReactNode) {
  return action !== null && action !== undefined && action !== false
}

function wrapActionPress(
  onPress: PressableProps['onPress'],
  close: () => void,
  closeOnActionPress: boolean,
) {
  return (event: GestureResponderEvent) => {
    onPress?.(event)
    if (closeOnActionPress) close()
  }
}

function renderActionItems(
  actions: SwipeCellActionItem[],
  close: () => void,
  closeOnActionPress: boolean,
  classNames: SwipeCellClassNames | undefined,
  styles: SwipeCellStyles | undefined,
) {
  return actions.map((action, index) => (
    <SwipeCellAction
      key={action.key ?? index}
      color={action.color}
      backgroundColor={action.backgroundColor}
      textColor={action.textColor}
      icon={action.icon}
      width={action.width}
      disabled={action.disabled}
      className={action.className}
      classNames={classNames}
      styles={styles}
      onPress={wrapActionPress(action.onPress, close, closeOnActionPress)}
    >
      {action.text ?? action.label}
    </SwipeCellAction>
  ))
}

function renderSingleAction(
  action: ReactNode,
  onPress: PressableProps['onPress'],
  close: () => void,
  closeOnActionPress: boolean,
  classNames: SwipeCellClassNames | undefined,
  styles: SwipeCellStyles | undefined,
) {
  if (!isVisibleAction(action)) return null
  return (
    <SwipeCellAction
      classNames={classNames}
      styles={styles}
      onPress={wrapActionPress(onPress, close, closeOnActionPress)}
    >
      {action}
    </SwipeCellAction>
  )
}

function renderAnimatedActions(
  testID: string | undefined,
  children: ReactNode,
  items: SwipeCellActionItem[] | undefined,
  side: SwipeCellSide,
  translateX: SharedValue<number>,
  widths: SharedValue<number[]>,
  widthsRef: { current: number[] },
  totalWidth: SharedValue<number>,
  totalWidthRef: { current: number },
  openStyleType: SwipeCellOpenStyleType,
  tokens: ReturnType<typeof getSwipeCellTokens>,
) {
  const elements = Children.toArray(children)
  return elements.map((child, index) => {
    const action = items?.[index]
    const color = action?.color
    const backgroundColor =
      action?.backgroundColor ?? getSwipeCellActionBackgroundColor(tokens, color)
    return (
      <SwipeCellAnimatedAction
        key={action?.key ?? index}
        testID={testID ? `${testID}-${side}-action-item-${index}` : undefined}
        side={side}
        index={index}
        count={elements.length}
        translateX={translateX}
        widths={widths}
        totalWidth={totalWidth}
        openStyleType={openStyleType}
        backgroundColor={backgroundColor}
        onLayout={(width) => {
          const next = Array.from({ length: elements.length }, (_, itemIndex) =>
            itemIndex === index ? width : (widthsRef.current[itemIndex] ?? 0),
          )
          widthsRef.current = next
          widths.value = [...next]
          if (next.every((itemWidth) => itemWidth > 0)) {
            const total = next.reduce((sum, itemWidth) => sum + itemWidth, 0)
            totalWidthRef.current = total
            totalWidth.value = total
          }
        }}
      >
        {child}
      </SwipeCellAnimatedAction>
    )
  })
}

export const SwipeCell = forwardRef<SwipeCellRef, SwipeCellProps>(function SwipeCell(
  {
    id: explicitId,
    children,
    actions,
    className,
    classNames,
    leftActions,
    rightActions,
    leftAction,
    rightAction,
    onLeftActionPress,
    onRightActionPress,
    closeOnActionPress = true,
    overshoot = true,
    openStyleType = 'layer',
    threshold = 0.15,
    dampRate = 15,
    contentDragLimit,
    disabled = false,
    style,
    styles: semanticStyles,
    onOpenStart,
    onOpen,
    onClose,
    accessibilityState,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = useMemo(() => getSwipeCellTokens(theme), [theme])
  const resolvedStyles = useMemo(() => getSwipeCellStyles(tokens), [tokens])
  const { shouldAnimate, durationScale } = useMotionConfig()
  const settleDuration = Math.max(0, Math.round(tokens.animationDuration * durationScale))
  const contentLimit =
    contentDragLimit !== undefined && Number.isFinite(contentDragLimit)
      ? Math.max(0, contentDragLimit)
      : undefined
  const group = useContext(SwipeCellGroupContext)
  const generatedId = useId()
  const cellId = explicitId ?? generatedId
  const rootRef = useRef<View>(null)
  const pendingOpenRef = useRef<SwipeCellSide | null>(null)
  const openSideRef = useRef<SwipeCellSide | null>(null)
  const [actionSide, setActionSide] = useState<SwipeCellSide | null>(null)
  const translateX = useSharedValue(0)
  const startX = useSharedValue(0)
  const leftWidth = useSharedValue(0)
  const rightWidth = useSharedValue(0)
  const leftItemWidths = useSharedValue<number[]>([])
  const rightItemWidths = useSharedValue<number[]>([])
  const leftItemWidthsRef = useRef<number[]>([])
  const rightItemWidthsRef = useRef<number[]>([])
  const leftWidthRef = useRef(0)
  const rightWidthRef = useRef(0)
  const animationGeneration = useSharedValue(0)
  const openSideShared = useSharedValue(0)
  const active = useSharedValue(false)
  const resolvedThreshold = Math.max(
    0.05,
    Math.min(0.95, Number.isFinite(threshold) ? threshold : 0.15),
  )
  const resolvedDampRate = Number.isFinite(dampRate) && dampRate > 0 ? dampRate : 15

  const resolvedRightActions = actions ?? rightActions
  const hasLeftAction =
    leftActions !== undefined ? leftActions.length > 0 : isVisibleAction(leftAction)
  const hasRightAction =
    resolvedRightActions !== undefined
      ? resolvedRightActions.length > 0
      : isVisibleAction(rightAction)
  const leftActionCount = hasLeftAction ? (leftActions?.length ?? 1) : 0
  const rightActionCount = hasRightAction ? (resolvedRightActions?.length ?? 1) : 0
  const gestureEnabled = !disabled && (hasLeftAction || hasRightAction)

  const notifyOpenStart = useCallback(() => {
    if (disabled) return
    onOpenStart?.()
    group?.requestOpen(cellId)
  }, [cellId, disabled, group, onOpenStart])

  const finishOpen = useCallback(
    (side: SwipeCellSide) => {
      openSideRef.current = side
      setActionSide(side)
      onOpen?.()
    },
    [onOpen],
  )

  const finishClose = useCallback(() => {
    const wasOpen = openSideRef.current !== null
    openSideRef.current = null
    setActionSide(null)
    if (wasOpen) onClose?.()
  }, [onClose])

  const animateTo = useCallback(
    (target: number, side: SwipeCellSide | null) => {
      scheduleOnUI(
        animateSwipeCellOnUI,
        target,
        side,
        settleDuration,
        shouldAnimate,
        translateX,
        animationGeneration,
        openSideShared,
        finishOpen,
        finishClose,
      )
    },
    [
      animationGeneration,
      finishClose,
      finishOpen,
      openSideShared,
      settleDuration,
      shouldAnimate,
      translateX,
    ],
  )

  const close = useCallback(() => {
    pendingOpenRef.current = null
    animateTo(0, null)
  }, [animateTo])

  const resolveOpenSide = useCallback((side: SwipeCellSide): SwipeCellSide | null => {
    if ((side === 'left' ? leftWidthRef.current : rightWidthRef.current) > 0) return side
    const fallback = side === 'left' ? 'right' : 'left'
    return (fallback === 'left' ? leftWidthRef.current : rightWidthRef.current) > 0
      ? fallback
      : null
  }, [])

  const open = useCallback(
    (side: SwipeCellSide = 'right') => {
      if (disabled) return
      if (!hasLeftAction && !hasRightAction) {
        close()
        return
      }

      notifyOpenStart()
      const resolvedSide = resolveOpenSide(side)
      if (!resolvedSide) {
        pendingOpenRef.current = side
        return
      }

      pendingOpenRef.current = null
      const width = resolvedSide === 'left' ? leftWidthRef.current : rightWidthRef.current
      animateTo(resolvedSide === 'left' ? width : -width, resolvedSide)
    },
    [animateTo, close, disabled, hasLeftAction, hasRightAction, notifyOpenStart, resolveOpenSide],
  )

  const handleActionLayout = useCallback(
    (side: SwipeCellSide, event: LayoutChangeEvent, count: number) => {
      const width = Number.isFinite(event.nativeEvent.layout.width)
        ? Math.max(0, event.nativeEvent.layout.width)
        : 0
      const itemWidthsRef = side === 'left' ? leftItemWidthsRef : rightItemWidthsRef
      const itemWidths = side === 'left' ? leftItemWidths : rightItemWidths
      if (itemWidthsRef.current.length !== count) {
        const nextWidths = Array.from(
          { length: count },
          (_, index) => itemWidthsRef.current[index] ?? 0,
        )
        itemWidthsRef.current = nextWidths
        itemWidths.value = [...nextWidths]
      }
      if (count === 1 && width > 0) {
        itemWidthsRef.current = [width]
        itemWidths.value = [width]
      }
      const measuredWidths = itemWidthsRef.current
      const measuredTotal =
        measuredWidths.length === count && measuredWidths.every((itemWidth) => itemWidth > 0)
          ? measuredWidths.reduce((sum, itemWidth) => sum + itemWidth, 0)
          : width
      const widthShared = side === 'left' ? leftWidth : rightWidth
      const widthRef = side === 'left' ? leftWidthRef : rightWidthRef
      widthRef.current = measuredTotal
      widthShared.value = measuredTotal

      if (pendingOpenRef.current === side && measuredTotal > 0) {
        pendingOpenRef.current = null
        animateTo(side === 'left' ? measuredTotal : -measuredTotal, side)
      }
    },
    [
      animateTo,
      leftItemWidths,
      leftItemWidthsRef,
      leftWidth,
      rightItemWidths,
      rightItemWidthsRef,
      rightWidth,
    ],
  )

  const pan = useMemo(() => {
    const enabled = gestureEnabled
    const duration = settleDuration
    const animate = shouldAnimate
    const settle = (target: number, side: SwipeCellSide | null) => {
      'worklet'
      animateSwipeCellOnUI(
        target,
        side,
        duration,
        animate,
        translateX,
        animationGeneration,
        openSideShared,
        finishOpen,
        finishClose,
      )
    }

    const gesture = Gesture.Pan()
      .enabled(enabled)
      .activeOffsetX([-10, 10])
      .failOffsetY([-10, 10])
      .onStart(() => {
        'worklet'
        if (!enabled) return
        cancelAnimation(translateX)
        animationGeneration.value += 1
        startX.value = translateX.value
        active.value = true
        scheduleOnRN(notifyOpenStart)
      })
      .onUpdate((event) => {
        'worklet'
        if (!enabled || !active.value) return
        const left = leftWidth.value
        const right = rightWidth.value
        let next = startX.value + event.translationX
        if (left <= 0 && next > 0) next = 0
        else if (next > left) {
          if (!overshoot) next = left
          else next = Math.min(next, left + Math.min(48, Math.abs(next) / resolvedDampRate))
        }
        if (right <= 0 && next < 0) next = 0
        else if (next < -right) {
          if (!overshoot) next = -right
          else next = Math.max(next, -right - Math.min(48, Math.abs(next) / resolvedDampRate))
        }
        translateX.value = next
      })
      .onEnd((event, success) => {
        'worklet'
        if (!enabled || !active.value) return
        active.value = false
        const left = leftWidth.value
        const right = rightWidth.value
        const current = translateX.value
        let target = 0
        let side: SwipeCellSide | null = null
        if (success) {
          if (openSideShared.value === 1) {
            if (
              left > 0 &&
              current > 0 &&
              (current > left * resolvedThreshold || event.velocityX > 500)
            ) {
              target = left
              side = 'left'
            } else if (
              right > 0 &&
              current < -right * (1 - resolvedThreshold) &&
              event.velocityX <= 500
            ) {
              target = -right
              side = 'right'
            }
          } else if (openSideShared.value === -1) {
            if (
              right > 0 &&
              current < 0 &&
              (Math.abs(current) > right * resolvedThreshold || event.velocityX < -500)
            ) {
              target = -right
              side = 'right'
            } else if (
              left > 0 &&
              current > left * (1 - resolvedThreshold) &&
              event.velocityX >= -500
            ) {
              target = left
              side = 'left'
            }
          } else if (
            left > 0 &&
            current > 0 &&
            (current > left * resolvedThreshold || event.velocityX > 500)
          ) {
            target = left
            side = 'left'
          } else if (
            right > 0 &&
            current < 0 &&
            (Math.abs(current) > right * resolvedThreshold || event.velocityX < -500)
          ) {
            target = -right
            side = 'right'
          }
        }
        settle(target, side)
      })
      .onFinalize(() => {
        'worklet'
        if (!enabled || !active.value) return
        active.value = false
        const left = leftWidth.value
        const right = rightWidth.value
        const current = translateX.value
        let target = 0
        let side: SwipeCellSide | null = null
        if (openSideShared.value === 1) {
          if (left > 0 && current > left * resolvedThreshold) {
            target = left
            side = 'left'
          } else if (right > 0 && current < -right * (1 - resolvedThreshold)) {
            target = -right
            side = 'right'
          }
        } else if (openSideShared.value === -1) {
          if (right > 0 && current < -right * resolvedThreshold) {
            target = -right
            side = 'right'
          } else if (left > 0 && current > left * (1 - resolvedThreshold)) {
            target = left
            side = 'left'
          }
        } else if (left > 0 && current > left * resolvedThreshold) {
          target = left
          side = 'left'
        } else if (right > 0 && current < -right * resolvedThreshold) {
          target = -right
          side = 'right'
        }
        settle(target, side)
      })

    if (testID) gesture.withTestId(`${testID}-gesture`)
    return gesture
  }, [
    active,
    animationGeneration,
    resolvedDampRate,
    finishClose,
    finishOpen,
    gestureEnabled,
    leftWidth,
    notifyOpenStart,
    overshoot,
    openSideShared,
    rightWidth,
    settleDuration,
    shouldAnimate,
    startX,
    resolvedThreshold,
    testID,
    translateX,
  ])

  const animatedContentStyle = useAnimatedStyle(() => {
    const translation =
      contentLimit === undefined
        ? translateX.value
        : Math.sign(translateX.value) * Math.min(Math.abs(translateX.value), contentLimit)
    return { transform: [{ translateX: translation }] }
  })

  useEffect(() => {
    if (!group) return undefined
    return group.register(cellId, close)
  }, [cellId, close, group])

  useLayoutEffect(() => {
    const nextLeftWidths = Array.from(
      { length: leftActionCount },
      (_, index) => leftItemWidthsRef.current[index] ?? 0,
    )
    const nextRightWidths = Array.from(
      { length: rightActionCount },
      (_, index) => rightItemWidthsRef.current[index] ?? 0,
    )
    leftItemWidthsRef.current = nextLeftWidths
    rightItemWidthsRef.current = nextRightWidths
    leftItemWidths.value = [...nextLeftWidths]
    rightItemWidths.value = [...nextRightWidths]
    const nextLeftWidth =
      nextLeftWidths.length > 0 && nextLeftWidths.every((width) => width > 0)
        ? nextLeftWidths.reduce((sum, width) => sum + width, 0)
        : 0
    const nextRightWidth =
      nextRightWidths.length > 0 && nextRightWidths.every((width) => width > 0)
        ? nextRightWidths.reduce((sum, width) => sum + width, 0)
        : 0
    leftWidthRef.current = nextLeftWidth
    rightWidthRef.current = nextRightWidth
    leftWidth.value = nextLeftWidth
    rightWidth.value = nextRightWidth
  }, [leftActionCount, leftItemWidths, leftWidth, rightActionCount, rightItemWidths, rightWidth])

  useEffect(() => {
    if (!disabled) return
    pendingOpenRef.current = null
    scheduleOnUI(() => {
      'worklet'
      animationGeneration.value += 1
      openSideShared.value = 0
      cancelAnimation(translateX)
      if (translateX.value !== 0) translateX.value = 0
    })
    if (openSideRef.current !== null) finishClose()
  }, [animationGeneration, disabled, finishClose, openSideShared, translateX])

  useEffect(
    () => () => {
      cancelAnimation(translateX)
    },
    [translateX],
  )

  useImperativeHandle(
    ref,
    () => ({
      open,
      close,
      measure: (callback) => rootRef.current?.measure(callback),
    }),
    [close, open],
  )

  const renderedLeftActions =
    leftActions !== undefined
      ? renderActionItems(leftActions, close, closeOnActionPress, classNames, semanticStyles)
      : renderSingleAction(
          leftAction,
          onLeftActionPress,
          close,
          closeOnActionPress,
          classNames,
          semanticStyles,
        )
  const renderedRightActions =
    resolvedRightActions !== undefined
      ? renderActionItems(
          resolvedRightActions,
          close,
          closeOnActionPress,
          classNames,
          semanticStyles,
        )
      : renderSingleAction(
          rightAction,
          onRightActionPress,
          close,
          closeOnActionPress,
          classNames,
          semanticStyles,
        )

  const animatedLeftActions = renderAnimatedActions(
    testID,
    renderedLeftActions,
    leftActions,
    'left',
    translateX,
    leftItemWidths,
    leftItemWidthsRef,
    leftWidth,
    leftWidthRef,
    openStyleType,
    tokens,
  )
  const animatedRightActions = renderAnimatedActions(
    testID,
    renderedRightActions,
    resolvedRightActions,
    'right',
    translateX,
    rightItemWidths,
    rightItemWidthsRef,
    rightWidth,
    rightWidthRef,
    openStyleType,
    tokens,
  )

  const rootClassName = semanticClassName(classNames, 'root', undefined, className)
  const actionsClassName = semanticClassName(classNames, 'actions')
  const contentClassName = semanticClassName(classNames, 'content')

  return (
    <View
      {...viewProps}
      ref={rootRef}
      collapsable={false}
      accessibilityState={disabled ? { ...accessibilityState, disabled: true } : accessibilityState}
      testID={testID}
      {...(isHarmony()
        ? {
            style: [
              resolvedStyles.root,
              resolveClassName(rootClassName).view,
              semanticStyles?.root,
              style,
            ],
          }
        : {
            className: rootClassName || undefined,
            style: [resolvedStyles.root, semanticStyles?.root, style],
          })}
    >
      <View
        pointerEvents="box-none"
        {...viewClassProps(actionsClassName || undefined, [
          resolvedStyles.actions,
          semanticStyles?.actions,
        ])}
      >
        {hasLeftAction ? (
          <View
            testID={testID ? `${testID}-left-action` : undefined}
            pointerEvents={actionSide === 'left' ? 'auto' : 'none'}
            accessibilityElementsHidden={actionSide !== 'left'}
            importantForAccessibility={actionSide === 'left' ? 'auto' : 'no-hide-descendants'}
            onLayout={(event) => handleActionLayout('left', event, leftActionCount)}
            style={[
              resolvedStyles.actionSlot,
              { position: 'absolute', top: 0, bottom: 0, left: 0 },
            ]}
          >
            {animatedLeftActions}
          </View>
        ) : null}
        {hasRightAction ? (
          <View
            testID={testID ? `${testID}-right-action` : undefined}
            pointerEvents={actionSide === 'right' ? 'auto' : 'none'}
            accessibilityElementsHidden={actionSide !== 'right'}
            importantForAccessibility={actionSide === 'right' ? 'auto' : 'no-hide-descendants'}
            onLayout={(event) => handleActionLayout('right', event, rightActionCount)}
            style={[
              resolvedStyles.actionSlot,
              { position: 'absolute', top: 0, bottom: 0, right: 0 },
            ]}
          >
            {animatedRightActions}
          </View>
        ) : null}
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View
          accessible={false}
          testID={testID ? `${testID}-motion` : undefined}
          {...(isHarmony()
            ? {
                style: [
                  resolvedStyles.content,
                  resolveClassName(contentClassName).view,
                  semanticStyles?.content,
                  animatedContentStyle,
                ],
              }
            : {
                className: contentClassName || undefined,
                style: [resolvedStyles.content, semanticStyles?.content, animatedContentStyle],
              })}
        >
          {renderTextContent(children)}
          {actionSide !== null && !disabled ? (
            <Pressable
              testID={testID ? `${testID}-close-overlay` : undefined}
              onPress={close}
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
            />
          ) : null}
        </Animated.View>
      </GestureDetector>
    </View>
  )
})

SwipeCell.displayName = 'SwipeCell'
