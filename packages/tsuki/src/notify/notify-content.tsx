import { createElement, forwardRef, useCallback, useContext, useMemo } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { createMotionSpringOnUI, scaleSpringConfig } from '../motion/animation'
import { useMotionConfig } from '../motion/useMotionConfig'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getNotifyTypeColor, NOTIFY_CLASS_NAMES } from './style'
import type { NotifyProps } from './types'

const NOTIFY_SWIPE_CLOSE_DISTANCE = -24
const NOTIFY_SWIPE_CLOSE_VELOCITY = -600
const NOTIFY_SETTLE_SPRING = { damping: 24, stiffness: 260 }

export interface NotifyContentProps extends Omit<
  NotifyProps,
  'visible' | 'defaultVisible' | 'onVisibleChange' | 'afterOpen' | 'afterClose' | 'duration'
> {
  onCloseRequest?: () => void
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

export const NotifyContent = forwardRef<ComponentRef<typeof View>, NotifyContentProps>(
  function NotifyContent(
    {
      children,
      message,
      type = 'primary',
      color,
      backgroundColor,
      safeAreaInsetTop = true,
      swipeToClose = true,
      onPress,
      closeOnPress = false,
      className,
      classNames,
      style,
      styles,
      accessibilityRole,
      accessibilityState,
      accessibilityLiveRegion = 'polite',
      accessible = true,
      testID,
      onCloseRequest,
      ...viewProps
    },
    ref,
  ) {
    const theme = useTsukiTheme()
    const tokens = theme.components.Notify
    const safeAreaInsets = useContext(SafeAreaInsetsContext)
    const topInset = safeAreaInsetTop ? Math.max(0, safeAreaInsets?.top ?? 0) : 0
    const paddingHorizontal = nonNegativeOr(tokens.paddingHorizontal, 16)
    const paddingVertical = nonNegativeOr(tokens.paddingVertical, 10)
    const fontSize = positiveOr(tokens.fontSize, 14)
    const lineHeight = positiveOr(tokens.lineHeight, 20)
    const typeColor = getNotifyTypeColor(theme, type)
    const resolvedBackgroundColor = backgroundColor ?? typeColor
    const resolvedColor = color ?? theme.semantic.colorPrimaryForeground
    const translateY = useSharedValue(0)
    const gestureActive = useSharedValue(false)
    const { shouldAnimate, durationScale } = useMotionConfig()
    const springConfig = useMemo(
      () => scaleSpringConfig(NOTIFY_SETTLE_SPRING, durationScale),
      [durationScale],
    )
    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
    }))
    const handleCloseRequest = useCallback(() => {
      onCloseRequest?.()
    }, [onCloseRequest])
    const handlePress = useCallback(() => {
      onPress?.()
      if (closeOnPress) onCloseRequest?.()
    }, [closeOnPress, onCloseRequest, onPress])
    const isPressable = onPress !== undefined || closeOnPress
    const resolvedRole = accessibilityRole ?? (isPressable ? 'button' : 'alert')

    const pan = useMemo(() => {
      const enabled = swipeToClose
      return Gesture.Pan()
        .enabled(enabled)
        .minDistance(4)
        .onStart(() => {
          'worklet'
          if (!enabled) return
          cancelAnimation(translateY)
          gestureActive.set(true)
        })
        .onUpdate((event) => {
          'worklet'
          if (!enabled || !gestureActive.get()) return
          const translation = event.translationY
          translateY.set(
            translation < 0 ? Math.max(translation, -160) : Math.min(translation * 0.35, 24),
          )
        })
        .onEnd((event, success) => {
          'worklet'
          if (!enabled || !gestureActive.get()) return
          gestureActive.set(false)
          const shouldClose =
            success &&
            (event.translationY <= NOTIFY_SWIPE_CLOSE_DISTANCE ||
              event.velocityY <= NOTIFY_SWIPE_CLOSE_VELOCITY)
          if (shouldClose) {
            scheduleOnRN(handleCloseRequest)
            return
          }
          translateY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
        })
        .onFinalize(() => {
          'worklet'
          if (!enabled || !gestureActive.get()) return
          gestureActive.set(false)
          translateY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
        })
    }, [gestureActive, handleCloseRequest, shouldAnimate, springConfig, swipeToClose, translateY])

    const content = children !== undefined ? children : message
    const rootClassName = semanticClassName(classNames, 'root', NOTIFY_CLASS_NAMES.root, className)
    const contentClassName = semanticClassName(classNames, 'content', NOTIFY_CLASS_NAMES.content)
    const textClassName = semanticClassName(classNames, 'text', NOTIFY_CLASS_NAMES.text)
    const rootDefaultStyle: ViewStyle = {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: resolvedBackgroundColor,
      paddingHorizontal,
      paddingTop: paddingVertical + topInset,
      paddingBottom: paddingVertical,
    }
    const contentDefaultStyle: ViewStyle = {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    }
    const textStyle: StyleProp<TextStyle> = [
      {
        color: resolvedColor,
        fontFamily: theme.typography.fontFamily,
        fontSize,
        lineHeight,
        textAlign: 'center',
        includeFontPadding: false,
        textAlignVertical: 'center',
      },
      styles?.text,
    ]
    const contentNode = createElement(
      View,
      {
        accessible: false,
        className: contentClassName,
        style: [contentDefaultStyle, styles?.content],
      } as ViewProps & { className?: string },
      renderTextContent(content, {
        className: textClassName,
        style: textStyle,
      }),
    )
    const rootProps = {
      ...viewProps,
      ref,
      accessible,
      accessibilityRole: resolvedRole,
      accessibilityState,
      accessibilityLiveRegion,
      className: rootClassName,
      style: [rootDefaultStyle, styles?.root, style],
      testID,
    }
    const bar = isPressable
      ? createElement(
          Pressable,
          {
            ...rootProps,
            onPress: handlePress,
          } as PressableProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
          contentNode,
        )
      : createElement(
          View,
          rootProps as ViewProps &
            RefAttributes<ComponentRef<typeof View>> & { className?: string },
          contentNode,
        )

    return createElement(
      View,
      {
        pointerEvents: 'box-none',
        style: StyleSheet.absoluteFill,
        testID: testID ? `${testID}-root` : undefined,
      } as ViewProps,
      <GestureDetector key="gesture" gesture={pan}>
        <View style={{ width: '100%' }}>
          <Animated.View style={[{ width: '100%' }, animatedStyle]}>{bar}</Animated.View>
        </View>
      </GestureDetector>,
    )
  },
)

NotifyContent.displayName = 'Notify.Content'
