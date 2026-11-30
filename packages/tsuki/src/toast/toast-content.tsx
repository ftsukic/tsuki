import { createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { ColorValue, PressableProps, StyleProp, ViewProps, ViewStyle } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Icon } from '../icon'
import { Loading } from '../loading'
import { semanticClassName } from '../style/semantic'
import { Text } from '../text'
import { TextClassContext } from '../text/context'
import { useTsukiTheme } from '../theme/theme'
import type { LoadingType } from '../loading/types'
import type { ToastClassNames, ToastIcon, ToastPosition, ToastStyles, ToastType } from './types'

interface ToastContentProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  type?: ToastType
  position?: ToastPosition
  message?: ReactNode
  icon?: ToastIcon
  loadingType?: LoadingType
  closeOnPress?: boolean
  onPress?: () => void
  className?: string
  classNames?: ToastClassNames
  style?: StyleProp<ViewStyle>
  styles?: ToastStyles
}

interface ToastMaskProps {
  overlay: boolean
  forbidClick: boolean
  closeOnPressOverlay: boolean
  overlayColor: ColorValue
  classNames?: ToastClassNames
  styles?: ToastStyles
  testID?: string
  onPress?: () => void
}

function isTextMessage(message: ReactNode): message is string | number {
  return typeof message === 'string' || typeof message === 'number'
}

export function ToastMask({
  overlay,
  forbidClick,
  closeOnPressOverlay,
  overlayColor,
  classNames,
  styles,
  testID,
  onPress,
}: ToastMaskProps) {
  if (!overlay && !forbidClick) return null

  const className = semanticClassName(classNames, 'mask', 'absolute inset-0')
  const pointerEvents = forbidClick || closeOnPressOverlay ? 'auto' : 'none'
  const props = {
    accessibilityElementsHidden: true,
    accessible: false,
    importantForAccessibility: 'no-hide-descendants' as const,
    onPress: closeOnPressOverlay ? onPress : undefined,
    pointerEvents,
    className,
    style: [
      StyleSheet.absoluteFill,
      { backgroundColor: overlay ? overlayColor : 'transparent' },
      styles?.mask,
    ],
    testID,
  }

  return createElement(Pressable, props as PressableProps & { className?: string })
}

const TOAST_EDGE_OFFSET = 56

export function ToastContent({
  type = 'text',
  position = 'middle',
  message,
  icon,
  loadingType = 'circular',
  closeOnPress = false,
  onPress,
  className,
  classNames,
  style,
  styles,
  accessibilityRole,
  accessibilityState,
  accessibilityLiveRegion = 'polite',
  accessible = true,
  testID,
  ...viewProps
}: ToastContentProps) {
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const positionOffsetStyle =
    position === 'top'
      ? { paddingTop: (safeAreaInsets?.top ?? 0) + TOAST_EDGE_OFFSET }
      : position === 'bottom'
        ? { paddingBottom: (safeAreaInsets?.bottom ?? 0) + TOAST_EDGE_OFFSET }
        : undefined
  const rootClassName = semanticClassName(classNames, 'root', [
    'absolute inset-0 flex-col items-center',
    position === 'top' ? 'justify-start' : position === 'bottom' ? 'justify-end' : 'justify-center',
  ])
  const containerClassName = semanticClassName(
    classNames,
    'container',
    'max-w-[280px] flex-col items-center rounded-tsuki-toast bg-tsuki-toast-background px-4 py-3',
    className,
  )
  const messageClassName = semanticClassName(
    classNames,
    'message',
    'text-center text-sm text-tsuki-toast-text',
  )
  const resolvedIcon =
    icon !== undefined
      ? icon
      : type === 'success'
        ? createElement(Icon, {
            name: 'CheckOutlined',
            size: 24,
            color: theme.semantic.colorSuccess,
          })
        : type === 'fail'
          ? createElement(Icon, {
              name: 'CloseOutlined',
              size: 24,
              color: theme.semantic.colorDanger,
            })
          : type === 'loading'
            ? createElement(Loading, { type: loadingType, color: theme.components.Toast.textColor })
            : null
  const iconContent =
    resolvedIcon == null || resolvedIcon === false
      ? null
      : createElement(
          View,
          {
            className: semanticClassName(classNames, 'icon', 'mb-2 items-center'),
            pointerEvents: 'none',
            style: styles?.icon,
          } as ViewProps & { className?: string },
          resolvedIcon,
        )
  const renderedMessage = isTextMessage(message) ? (
    <Text style={styles?.message}>{message}</Text>
  ) : (
    message
  )
  const content = createElement(
    TextClassContext.Provider,
    { value: messageClassName },
    renderedMessage,
  )
  const containerProps = {
    ...viewProps,
    accessibilityLiveRegion,
    accessibilityRole: accessibilityRole ?? (type === 'loading' ? 'progressbar' : 'alert'),
    accessibilityState: { busy: type === 'loading', ...accessibilityState },
    accessible,
    className: containerClassName,
    style: [styles?.container, style],
    testID,
  }
  const container = closeOnPress
    ? createElement(
        Pressable,
        { ...containerProps, onPress } as PressableProps & { className?: string },
        iconContent,
        content,
      )
    : createElement(
        View,
        { ...containerProps, pointerEvents: 'none' } as ViewProps & { className?: string },
        iconContent,
        content,
      )

  return createElement(
    View,
    {
      className: rootClassName,
      pointerEvents: 'box-none',
      style: [StyleSheet.absoluteFill, positionOffsetStyle, styles?.root],
      testID: testID ? `${testID}-root` : undefined,
    } as ViewProps & { className?: string },
    container,
  )
}
