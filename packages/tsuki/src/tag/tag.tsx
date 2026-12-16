import { createElement, forwardRef } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Pressable, Text as RNText, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getTagTextColor, getTagToneStyle, tagVariants } from './style'
import type { TagProps } from './types'

function getTextStyle(
  size: NonNullable<TagProps['size']>,
  theme: ReturnType<typeof useTsukiTheme>,
) {
  const fontSize =
    size === 'small'
      ? theme.components.Tag.fontSizeSmall
      : size === 'large'
        ? theme.components.Tag.fontSizeLarge
        : theme.components.Tag.fontSize
  return {
    fontSize,
    lineHeight: fontSize + (size === 'small' ? 3 : 4),
    fontFamily: theme.typography.fontFamily,
  }
}

export const Tag = forwardRef<ComponentRef<typeof Pressable>, TagProps>(function Tag(
  {
    children,
    variant = 'solid',
    tone = 'primary',
    size = 'medium',
    shape = 'fillet',
    closable = false,
    closeAccessibilityLabel = 'Remove tag',
    onClose,
    icon,
    disabled = false,
    onPress,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    ...pressableProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const isDisabled = Boolean(disabled)
  const tagToneStyle = getTagToneStyle(theme, variant, tone, isDisabled)
  const contentColor = getTagTextColor(theme, variant, tone)
  const textStyle = getTextStyle(size, theme)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    tagVariants({ size, shape }),
    className,
  )
  const handleClose = (event: Parameters<NonNullable<TagProps['onClose']>>[0]) => {
    event.stopPropagation()
    if (!isDisabled) onClose?.(event)
  }
  const iconNode =
    icon == null || icon === false
      ? null
      : createElement(
          View,
          {
            accessible: false,
            className: semanticClassName(classNames, 'icon'),
            pointerEvents: 'none',
            style: styles?.icon,
          } as ViewProps & { className?: string },
          renderTextContent(icon),
        )
  const closeNode = closable
    ? createElement(
        Pressable,
        {
          accessibilityLabel: closeAccessibilityLabel,
          accessibilityRole: 'button',
          accessibilityState: { disabled: isDisabled },
          className: semanticClassName(classNames, 'close'),
          disabled: isDisabled,
          hitSlop: { top: 4, right: 4, bottom: 4, left: 4 },
          onPress: handleClose,
          style: styles?.close,
        } as React.ComponentProps<typeof Pressable> & { className?: string },
        createElement(
          RNText,
          {
            accessibilityElementsHidden: true,
            importantForAccessibility: 'no-hide-descendants',
            className: semanticClassName(classNames, 'closeIcon'),
            style: [
              textStyle,
              contentColor ? { color: contentColor } : undefined,
              styles?.closeIcon,
            ],
          } as React.ComponentProps<typeof RNText> & { className?: string },
          '×',
        ),
      )
    : null

  return createElement(
    PressableRuntime,
    {
      ...pressableProps,
      ref,
      onPress,
      disabled: isDisabled,
      feedback: { mode: 'opacity' },
      accessibilityRole: accessibilityRole ?? (onPress ? 'button' : undefined),
      accessibilityState: {
        ...accessibilityState,
        disabled: isDisabled || accessibilityState?.disabled,
      },
      className: rootClassName,
      style: [tagToneStyle, styles?.root, style],
    } as PressableRuntimeProps & RefAttributes<ComponentRef<typeof Pressable>>,
    iconNode,
    createElement(
      TextClassContext.Provider,
      { value: semanticClassName(classNames, 'content') },
      renderTextContent(children, {
        numberOfLines: 1,
        ellipsizeMode: 'tail',
        style: [textStyle, contentColor ? { color: contentColor } : undefined, styles?.content],
      }),
    ),
    closeNode,
  )
})

Tag.displayName = 'Tag'
