import { createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import type { ColorValue, PressableProps, StyleProp, ViewProps, ViewStyle } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Icon } from '../icon'
import { Loading } from '../loading'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { TextClassContext } from '../text/context'
import { useTsukiTheme } from '../theme/theme'
import type { LoadingType } from '../loading/types'
import type { ToastClassNames, ToastIcon, ToastPosition, ToastStyles, ToastType } from './types'

interface ToastContentProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  type?: ToastType
  position?: ToastPosition
  message?: ReactNode
  icon?: ToastIcon
  iconSize?: number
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

export function ToastContent({
  type = 'text',
  position = 'middle',
  message,
  icon,
  iconSize = 36,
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
  const { height: windowHeight } = useWindowDimensions()
  const edgeOffset = Math.round(windowHeight * 0.2)
  const positionOffsetStyle =
    position === 'top'
      ? { paddingTop: Math.max((safeAreaInsets?.top ?? 0) + 16, edgeOffset) }
      : position === 'bottom'
        ? { paddingBottom: Math.max((safeAreaInsets?.bottom ?? 0) + 16, edgeOffset) }
        : undefined
  const rootClassName = semanticClassName(classNames, 'root', [
    'absolute inset-0 flex-col items-center',
    position === 'top' ? 'justify-start' : position === 'bottom' ? 'justify-end' : 'justify-center',
  ])
  const resolvedIcon =
    icon !== undefined
      ? icon
      : type === 'success'
        ? createElement(Icon, {
            name: 'CheckOutlined',
            size: iconSize,
            color: theme.components.Toast.textColor,
          })
        : type === 'fail'
          ? createElement(Icon, {
              name: 'ExclamationOutlined',
              size: iconSize,
              color: theme.components.Toast.textColor,
            })
          : type === 'loading'
            ? createElement(Loading, {
                type: loadingType,
                size: iconSize === 36 ? 30 : iconSize,
                color: theme.components.Toast.textColor,
                style: { padding: 4 },
              })
            : null
  const hasIcon = resolvedIcon != null && resolvedIcon !== false
  const hasMessage =
    message !== undefined && message !== null && message !== false && message !== ''
  const containerClassName = semanticClassName(
    classNames,
    'container',
    [
      'flex-col items-center justify-center rounded-tsuki-toast bg-tsuki-toast-background',
      hasIcon ? 'w-[120px] min-h-[120px] p-4' : 'min-w-[96px] max-w-[70%] px-3 py-2',
    ],
    className,
  )
  const messageClassName = semanticClassName(
    classNames,
    'message',
    'text-center text-tsuki-toast-font-size text-tsuki-toast-text',
  )
  const iconContent = !hasIcon
    ? null
    : createElement(
        View,
        {
          className: semanticClassName(classNames, 'icon', 'items-center'),
          pointerEvents: 'none',
          style: styles?.icon,
        } as ViewProps & { className?: string },
        renderTextContent(resolvedIcon),
      )
  const fontSize = theme.components.Toast.fontSize
  const renderedMessage = renderTextContent(message, {
    style: [
      {
        fontSize,
        lineHeight: Math.max(20, fontSize + 6),
        ...(hasIcon && hasMessage ? { marginTop: 8 } : {}),
      },
      styles?.message,
    ],
  })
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
