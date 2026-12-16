import { Fragment, createElement, forwardRef, isValidElement, useCallback, useState } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, View } from 'react-native'
import type { GestureResponderEvent, PressableProps, ViewProps } from 'react-native'
import { Icon } from '../icon'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { NoticeBarContent } from './notice-bar-content'
import {
  getNoticeBarToneColors,
  normalizeNoticeBarDelay,
  normalizeNoticeBarSpeed,
  NOTICE_BAR_CLASS_NAMES,
} from './style'
import type { NoticeBarProps } from './types'

function isRenderable(value: unknown): boolean {
  return value !== undefined && value !== null && value !== false
}

function getPrimitiveText(value: ReactNode): string | undefined {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return String(value)
  }
  if (Array.isArray(value)) {
    const parts = value.map(getPrimitiveText)
    return parts.every((part): part is string => part !== undefined) ? parts.join('') : undefined
  }
  if (isValidElement<{ children?: ReactNode }>(value) && value.type === Fragment) {
    return getPrimitiveText(value.props.children)
  }
  return undefined
}

export const NoticeBar = forwardRef<ComponentRef<typeof View>, NoticeBarProps>(function NoticeBar(
  {
    children,
    text,
    tone = 'warning',
    color,
    backgroundColor,
    leftIcon,
    rightIcon,
    closable = false,
    closeAccessibilityLabel = '关闭',
    onClose,
    visible,
    defaultVisible = true,
    onVisibleChange,
    wrapable = false,
    scrollable,
    speed,
    delay,
    onPress,
    disabled = false,
    className,
    classNames,
    style,
    styles,
    accessibilityLabel,
    accessibilityHint,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.NoticeBar
  const isControlled = visible !== undefined
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const isVisible = isControlled ? Boolean(visible) : uncontrolledVisible
  const isDisabled = Boolean(disabled)
  const resolvedColors = getNoticeBarToneColors(theme, tone, color, backgroundColor)
  const resolvedSpeed = normalizeNoticeBarSpeed(speed)
  const resolvedDelay = normalizeNoticeBarDelay(delay)
  const resolvedMinHeight =
    typeof tokens.minHeight === 'number' && Number.isFinite(tokens.minHeight)
      ? Math.max(0, tokens.minHeight)
      : 40
  const resolvedPaddingHorizontal =
    typeof tokens.paddingHorizontal === 'number' && Number.isFinite(tokens.paddingHorizontal)
      ? Math.max(0, tokens.paddingHorizontal)
      : 16
  const resolvedPaddingVertical =
    typeof tokens.paddingVertical === 'number' && Number.isFinite(tokens.paddingVertical)
      ? Math.max(0, tokens.paddingVertical)
      : 8
  const resolvedFontSize =
    typeof tokens.fontSize === 'number' && Number.isFinite(tokens.fontSize) && tokens.fontSize > 0
      ? tokens.fontSize
      : 14
  const resolvedLineHeight =
    typeof tokens.lineHeight === 'number' &&
    Number.isFinite(tokens.lineHeight) &&
    tokens.lineHeight > 0
      ? tokens.lineHeight
      : 20
  const resolvedIconSize =
    typeof tokens.iconSize === 'number' && Number.isFinite(tokens.iconSize) && tokens.iconSize > 0
      ? tokens.iconSize
      : 16
  const content = children !== undefined ? children : text
  const contentLabel = accessibilityLabel ?? getPrimitiveText(content)
  const showClose = closable || onClose !== undefined
  const effectiveWrapable = wrapable && scrollable !== true

  const handleClose = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.()
      if (isDisabled || !isVisible) return
      if (!isControlled) setUncontrolledVisible(false)
      onVisibleChange?.(false)
      onClose?.()
    },
    [isControlled, isDisabled, isVisible, onClose, onVisibleChange],
  )

  const handlePress = useCallback(() => {
    if (isDisabled) return
    onPress?.()
  }, [isDisabled, onPress])

  if (!isVisible) return null

  const rootClassName = semanticClassName(
    classNames,
    'root',
    NOTICE_BAR_CLASS_NAMES.root,
    className,
  )
  const bodyClassName = semanticClassName(classNames, 'body', NOTICE_BAR_CLASS_NAMES.body)
  const contentClassName = semanticClassName(classNames, 'content', NOTICE_BAR_CLASS_NAMES.content)
  const textClassName = semanticClassName(classNames, 'text', NOTICE_BAR_CLASS_NAMES.text)
  const textStyle = [
    {
      color: resolvedColors.color,
      fontFamily: theme.typography.fontFamily,
      fontSize: resolvedFontSize,
      lineHeight: resolvedLineHeight,
      includeFontPadding: false,
      textAlignVertical: 'center' as const,
    },
    styles?.text,
  ]
  const iconTextStyle = {
    color: resolvedColors.color,
    fontFamily: theme.typography.fontFamily,
    fontSize: resolvedFontSize,
    lineHeight: resolvedLineHeight,
  }
  const rootStyle = [
    {
      minHeight: resolvedMinHeight,
      paddingHorizontal: resolvedPaddingHorizontal,
      paddingVertical: resolvedPaddingVertical,
      backgroundColor: resolvedColors.backgroundColor,
      opacity: isDisabled ? 0.5 : 1,
    },
    styles?.root,
    style,
  ]
  const bodyStyle = [
    {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    styles?.body,
  ]
  const leftIconNode = isRenderable(leftIcon)
    ? createElement(
        View,
        {
          accessible: false,
          pointerEvents: 'none',
          className: semanticClassName(classNames, 'leftIcon', NOTICE_BAR_CLASS_NAMES.leftIcon),
          style: styles?.leftIcon,
        } as ViewProps & { className?: string },
        renderTextContent(leftIcon, { style: iconTextStyle }),
      )
    : null
  const rightIconNode = isRenderable(rightIcon)
    ? createElement(
        View,
        {
          accessible: false,
          pointerEvents: 'none',
          className: semanticClassName(classNames, 'rightIcon', NOTICE_BAR_CLASS_NAMES.rightIcon),
          style: styles?.rightIcon,
        } as ViewProps & { className?: string },
        renderTextContent(rightIcon, { style: iconTextStyle }),
      )
    : null
  const bodyContent = [
    leftIconNode,
    createElement(NoticeBarContent, {
      key: 'content',
      content,
      contentClassName,
      contentStyle: styles?.content,
      delay: resolvedDelay,
      scrollable,
      speed: resolvedSpeed,
      testID: viewProps.testID ? `${viewProps.testID}-content` : undefined,
      textClassName,
      textStyle,
      wrapable: effectiveWrapable,
    }),
  ]
  const body = onPress
    ? createElement(
        Pressable,
        {
          key: 'body',
          accessible: true,
          accessibilityRole: 'button',
          accessibilityLabel: contentLabel,
          accessibilityHint,
          accessibilityLiveRegion: 'polite',
          accessibilityState: { disabled: isDisabled },
          disabled: isDisabled,
          onPress: handlePress,
          className: bodyClassName,
          style: bodyStyle,
        } as PressableProps & { className?: string },
        ...bodyContent,
      )
    : createElement(
        View,
        {
          key: 'body',
          accessible: true,
          accessibilityRole: 'alert',
          accessibilityLabel: contentLabel,
          accessibilityHint,
          accessibilityLiveRegion: 'polite',
          accessibilityState: { disabled: isDisabled },
          className: bodyClassName,
          style: bodyStyle,
        } as ViewProps & { className?: string },
        ...bodyContent,
      )
  const closeNode = showClose
    ? createElement(
        Pressable,
        {
          key: 'close',
          accessibilityLabel: closeAccessibilityLabel,
          accessibilityRole: 'button',
          accessibilityState: { disabled: isDisabled },
          disabled: isDisabled,
          hitSlop: 8,
          onPress: handleClose,
          className: semanticClassName(
            classNames,
            'closeAction',
            NOTICE_BAR_CLASS_NAMES.closeAction,
          ),
          style: styles?.closeAction,
        } as PressableProps & { className?: string },
        createElement(Icon, {
          name: 'CloseOutlined',
          size: resolvedIconSize,
          color: resolvedColors.color,
        }),
      )
    : null

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessible: false,
      className: rootClassName,
      style: rootStyle,
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    body,
    rightIconNode,
    closeNode,
  )
})

NoticeBar.displayName = 'NoticeBar'
