import { createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Icon } from '../icon'
import { Loading } from '../loading'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import type { MessageClassNames, MessageIcon, MessageStyles, MessageType } from './types'

interface MessageContentProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  type?: MessageType
  message?: ReactNode
  icon?: MessageIcon
  loadingSize?: number
  loadingType?: 'circular' | 'spinner'
  topOffset?: number
  allowFontScaling?: boolean
  stacked?: boolean
  className?: string
  classNames?: MessageClassNames
  style?: ViewProps['style']
  styles?: MessageStyles
}

const iconNames = {
  info: 'CheckCircleOutlined',
  success: 'CheckCircleOutlined',
  warning: 'ExclamationCircleOutlined',
  error: 'CloseCircleOutlined',
} as const

export function MessageContent({
  type = 'info',
  message,
  icon,
  loadingSize,
  loadingType = 'circular',
  topOffset,
  allowFontScaling,
  stacked = false,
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
}: MessageContentProps) {
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const tokens = theme.components.Message
  const safeTop = Math.max(0, safeAreaInsets?.top ?? 0)
  const offset = Math.max(0, topOffset ?? tokens.topOffset)
  const resolvedColor =
    type === 'info'
      ? tokens.infoColor
      : type === 'success'
        ? tokens.successColor
        : type === 'warning'
          ? tokens.warningColor
          : type === 'error'
            ? tokens.errorColor
            : tokens.loadingColor
  const backgroundColor =
    type === 'info'
      ? tokens.infoBackgroundColor
      : type === 'success'
        ? tokens.successBackgroundColor
        : type === 'warning'
          ? tokens.warningBackgroundColor
          : type === 'error'
            ? tokens.errorBackgroundColor
            : tokens.loadingBackgroundColor
  const resolvedIcon =
    icon !== undefined
      ? icon
      : type === 'loading'
        ? createElement(Loading, {
            accessible: false,
            importantForAccessibility: 'no-hide-descendants',
            type: loadingType,
            size: loadingSize ?? tokens.loadingSize,
            color: resolvedColor,
            testID: testID ? `${testID}-loading` : undefined,
          })
        : createElement(Icon, {
            name: iconNames[type],
            size: 16,
            color: resolvedColor,
            testID: testID ? `${testID}-icon-content` : undefined,
          })
  const hasIcon = resolvedIcon !== null && resolvedIcon !== undefined && resolvedIcon !== false
  const rootClassName = semanticClassName(
    classNames,
    'root',
    stacked ? 'w-full items-center' : 'absolute inset-x-0 top-0 items-center',
    className,
  )
  const containerClassName = semanticClassName(
    classNames,
    'container',
    'max-w-[88%] flex-row items-center gap-1.5 rounded-xl px-3 py-1.5',
  )
  const messageClassName = semanticClassName(classNames, 'message', 'text-tsuki-foreground')
  const renderedMessage = renderTextContent(message, {
    allowFontScaling: allowFontScaling ?? theme.typography.allowFontScaling,
    style: [
      theme.typography.fontFamily ? { fontFamily: theme.typography.fontFamily } : undefined,
      { color: resolvedColor, fontSize: tokens.fontSize },
      styles?.message,
    ],
    testID: testID ? `${testID}-text` : undefined,
  })
  const content = createElement(
    TextClassContext.Provider,
    { value: messageClassName },
    renderedMessage,
  )

  return createElement(
    View,
    {
      className: rootClassName,
      pointerEvents: 'box-none',
      style: stacked
        ? [{ width: '100%', alignItems: 'center' }, styles?.root, style]
        : [StyleSheet.absoluteFill, { paddingTop: safeTop + offset }, styles?.root, style],
      testID: testID ? `${testID}-root` : undefined,
    } as ViewProps & { className?: string },
    createElement(
      View,
      {
        ...viewProps,
        accessibilityLiveRegion,
        accessibilityRole: accessibilityRole ?? (type === 'loading' ? 'progressbar' : 'alert'),
        accessibilityState: { busy: type === 'loading', ...accessibilityState },
        accessible,
        className: containerClassName,
        style: [
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: tokens.borderRadius,
            backgroundColor,
            maxWidth: '88%',
            alignSelf: 'center',
            boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.12)',
          },
          styles?.container,
        ],
        testID,
      } as ViewProps & { className?: string },
      hasIcon
        ? createElement(
            View,
            {
              className: semanticClassName(classNames, 'icon', 'items-center justify-center'),
              pointerEvents: 'none',
              style: styles?.icon,
              testID: testID ? `${testID}-icon` : undefined,
            } as ViewProps & { className?: string },
            renderTextContent(resolvedIcon),
          )
        : null,
      content,
    ),
  )
}
