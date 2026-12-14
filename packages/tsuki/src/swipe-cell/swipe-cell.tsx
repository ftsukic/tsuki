import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { GestureResponderEvent, LayoutChangeEvent, PressableProps } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { useTsukiTheme } from '../theme'
import { SwipeCellAction } from './swipe-cell-action'
import { SwipeCellGroupContext } from './context'
import { getSwipeCellStyles, getSwipeCellTokens } from './style'
import type { SwipeCellActionItem, SwipeCellProps, SwipeCellRef, SwipeCellSide } from './types'

const SETTLE_DURATION = 200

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
) {
  return actions.map((action, index) => (
    <SwipeCellAction
      key={action.key ?? index}
      color={action.color}
      backgroundColor={action.backgroundColor}
      textColor={action.textColor}
      width={action.width}
      disabled={action.disabled}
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
) {
  if (!isVisibleAction(action)) return null
  return (
    <SwipeCellAction onPress={wrapActionPress(onPress, close, closeOnActionPress)}>
      {action}
    </SwipeCellAction>
  )
}

/**
 * @deprecated Use `SwipeCell` only while migrating off the beta.1 surface.
 * Compatibility port of the beta.1 swipe row.
 */
export const SwipeCell = forwardRef<SwipeCellRef, SwipeCellProps>(function SwipeCell(
  {
    id: explicitId,
    children,
    actions,
    className,
    leftActions,
    rightActions,
    leftAction,
    rightAction,
    onLeftActionPress,
    onRightActionPress,
    closeOnActionPress = true,
    overshoot = false,
    contentDragLimit,
    style,
    styles: semanticStyles,
    onOpenStart,
    onOpen,
    onClose,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = useMemo(() => getSwipeCellTokens(theme), [theme])
  const resolvedStyles = useMemo(() => getSwipeCellStyles(tokens), [tokens])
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
  const active = useSharedValue(false)

  const resolvedRightActions = actions ?? rightActions
  const hasLeftAction =
    leftActions !== undefined ? leftActions.length > 0 : isVisibleAction(leftAction)
  const hasRightAction =
    resolvedRightActions !== undefined
      ? resolvedRightActions.length > 0
      : isVisibleAction(rightAction)

  const notifyOpenStart = useCallback(() => {
    onOpenStart?.()
    group?.requestOpen(cellId)
  }, [cellId, group, onOpenStart])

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
      translateX.value = withTiming(target, { duration: SETTLE_DURATION }, (finished) => {
        if (!finished) return
        if (side) scheduleOnRN(finishOpen, side)
        else scheduleOnRN(finishClose)
      })
    },
    [finishClose, finishOpen, translateX],
  )

  const close = useCallback(() => {
    pendingOpenRef.current = null
    animateTo(0, null)
  }, [animateTo])

  const resolveOpenSide = useCallback(
    (side: SwipeCellSide): SwipeCellSide | null => {
      if ((side === 'left' ? leftWidth.value : rightWidth.value) > 0) return side
      const fallback = side === 'left' ? 'right' : 'left'
      return (fallback === 'left' ? leftWidth.value : rightWidth.value) > 0 ? fallback : null
    },
    [leftWidth, rightWidth],
  )

  const open = useCallback(
    (side: SwipeCellSide = 'right') => {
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
      const width = resolvedSide === 'left' ? leftWidth.value : rightWidth.value
      animateTo(resolvedSide === 'left' ? width : -width, resolvedSide)
    },
    [
      animateTo,
      close,
      hasLeftAction,
      hasRightAction,
      leftWidth,
      notifyOpenStart,
      resolveOpenSide,
      rightWidth,
    ],
  )

  const handleActionLayout = useCallback(
    (side: SwipeCellSide, event: LayoutChangeEvent) => {
      const width = Number.isFinite(event.nativeEvent.layout.width)
        ? Math.max(0, event.nativeEvent.layout.width)
        : 0
      if (side === 'left') leftWidth.value = width
      else rightWidth.value = width

      if (pendingOpenRef.current === side && width > 0) {
        pendingOpenRef.current = null
        animateTo(side === 'left' ? width : -width, side)
      }
    },
    [animateTo, leftWidth, rightWidth],
  )

  const pan = useMemo(() => {
    const settle = (target: number, side: SwipeCellSide | null) => {
      'worklet'
      translateX.value = withTiming(target, { duration: SETTLE_DURATION }, (finished) => {
        if (!finished) return
        if (side) scheduleOnRN(finishOpen, side)
        else scheduleOnRN(finishClose)
      })
    }

    const gesture = Gesture.Pan()
      .enabled(hasLeftAction || hasRightAction)
      .activeOffsetX([-10, 10])
      .failOffsetY([-10, 10])
      .onStart(() => {
        'worklet'
        startX.value = translateX.value
        active.value = true
        scheduleOnRN(notifyOpenStart)
      })
      .onUpdate((event) => {
        'worklet'
        if (!active.value) return
        const left = leftWidth.value
        const right = rightWidth.value
        let next = startX.value + event.translationX
        if (next > left) next = left + (next - left) * (overshoot ? 0.3 : 0)
        if (next < -right) next = -right + (next + right) * (overshoot ? 0.3 : 0)
        translateX.value = next
      })
      .onEnd((event, success) => {
        'worklet'
        if (!active.value) return
        active.value = false
        const left = leftWidth.value
        const right = rightWidth.value
        const current = translateX.value
        let target = 0
        let side: SwipeCellSide | null = null
        if (success) {
          if (left > 0 && (event.velocityX > 500 || current > left / 2)) {
            target = left
            side = 'left'
          } else if (right > 0 && (event.velocityX < -500 || current < -right / 2)) {
            target = -right
            side = 'right'
          }
        }
        settle(target, side)
      })
      .onFinalize(() => {
        'worklet'
        if (!active.value) return
        active.value = false
        const left = leftWidth.value
        const right = rightWidth.value
        const current = translateX.value
        let target = 0
        let side: SwipeCellSide | null = null
        if (left > 0 && current > left / 2) {
          target = left
          side = 'left'
        } else if (right > 0 && current < -right / 2) {
          target = -right
          side = 'right'
        }
        settle(target, side)
      })

    if (testID) gesture.withTestId(`${testID}-gesture`)
    return gesture
  }, [
    active,
    finishClose,
    finishOpen,
    hasLeftAction,
    hasRightAction,
    leftWidth,
    notifyOpenStart,
    overshoot,
    rightWidth,
    startX,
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
      ? renderActionItems(leftActions, close, closeOnActionPress)
      : renderSingleAction(leftAction, onLeftActionPress, close, closeOnActionPress)
  const renderedRightActions =
    resolvedRightActions !== undefined
      ? renderActionItems(resolvedRightActions, close, closeOnActionPress)
      : renderSingleAction(rightAction, onRightActionPress, close, closeOnActionPress)

  return (
    <View
      {...viewProps}
      ref={rootRef}
      collapsable={false}
      testID={testID}
      {...(isHarmony()
        ? {
            style: [
              resolvedStyles.root,
              resolveClassName(className).view,
              semanticStyles?.root,
              style,
            ],
          }
        : { className, style: [resolvedStyles.root, semanticStyles?.root, style] })}
    >
      <View pointerEvents="box-none" style={[resolvedStyles.actions, semanticStyles?.actions]}>
        {hasLeftAction ? (
          <View
            testID={testID ? `${testID}-left-action` : undefined}
            pointerEvents={actionSide === 'left' ? 'auto' : 'none'}
            accessibilityElementsHidden={actionSide !== 'left'}
            importantForAccessibility={actionSide === 'left' ? 'auto' : 'no-hide-descendants'}
            onLayout={(event) => handleActionLayout('left', event)}
            style={resolvedStyles.actionSlot}
          >
            {renderedLeftActions}
          </View>
        ) : null}
        <View pointerEvents="none" style={{ flex: 1 }} />
        {hasRightAction ? (
          <View
            testID={testID ? `${testID}-right-action` : undefined}
            pointerEvents={actionSide === 'right' ? 'auto' : 'none'}
            accessibilityElementsHidden={actionSide !== 'right'}
            importantForAccessibility={actionSide === 'right' ? 'auto' : 'no-hide-descendants'}
            onLayout={(event) => handleActionLayout('right', event)}
            style={resolvedStyles.actionSlot}
          >
            {renderedRightActions}
          </View>
        ) : null}
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View
          accessible={false}
          testID={testID ? `${testID}-motion` : undefined}
          style={[resolvedStyles.content, semanticStyles?.content, animatedContentStyle]}
        >
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  )
})

SwipeCell.displayName = 'SwipeCell'
