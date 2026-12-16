import { Fragment, createElement, forwardRef, isValidElement, useCallback } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type {
  GestureResponderEvent,
  PressableProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { useGridContext } from './context'
import { getGridContentStyle, GRID_ITEM_CLASS_NAMES, resolveGridBadge } from './style'
import type { GridItemProps } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function isRenderable(value: ReactNode): boolean {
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

export const GridItem = forwardRef<ComponentRef<typeof View>, GridItemProps>(function GridItem(
  {
    icon,
    text,
    badge,
    badgeMax = 99,
    disabled = false,
    onPress,
    onLongPress,
    children,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    accessibilityLabel,
    testID,
    ...pressableProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Grid
  const grid = useGridContext()
  const isDisabled = Boolean(disabled)
  const isInteractive = onPress !== undefined
  const paddingHorizontal = nonNegativeOr(tokens.paddingHorizontal, 8)
  const paddingVertical = nonNegativeOr(tokens.paddingVertical, 16)
  const iconSize = positiveOr(tokens.iconSize, 24)
  const fontSize = positiveOr(tokens.fontSize, 12)
  const lineHeight = positiveOr(tokens.lineHeight, 16)
  const gap = nonNegativeOr(tokens.gap, 6)
  const borderRadius = nonNegativeOr(tokens.borderRadius, 8)
  const badgeModel = resolveGridBadge(badge, badgeMax)
  const hasCustomChildren = children !== undefined
  const hasIcon = !hasCustomChildren && isRenderable(icon)
  const resolvedText = hasCustomChildren ? children : text
  const hasText = isRenderable(resolvedText)
  const rootClassName = semanticClassName(classNames, 'root', GRID_ITEM_CLASS_NAMES.root, className)
  const contentClassName = semanticClassName(classNames, 'content', GRID_ITEM_CLASS_NAMES.content)
  const iconClassName = semanticClassName(classNames, 'icon', GRID_ITEM_CLASS_NAMES.icon)
  const textClassName = semanticClassName(classNames, 'text', GRID_ITEM_CLASS_NAMES.text)
  const badgeClassName = semanticClassName(classNames, 'badge', GRID_ITEM_CLASS_NAMES.badge)
  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (isDisabled) return
      onPress?.(event)
    },
    [isDisabled, onPress],
  )
  const handleLongPress = useCallback(
    (event: GestureResponderEvent) => {
      if (isDisabled) return
      onLongPress?.(event)
    },
    [isDisabled, onLongPress],
  )

  const rootDefaultStyle: ViewStyle = {
    alignSelf: 'stretch',
    alignItems: grid.center ? 'center' : 'flex-start',
    justifyContent: grid.center ? 'center' : 'flex-start',
    backgroundColor: theme.semantic.colorSurfaceElevated,
    paddingHorizontal,
    paddingVertical,
    aspectRatio: grid.square ? 1 : undefined,
    opacity: isDisabled ? 0.4 : 1,
    ...(grid.gutter > 0
      ? {
          borderWidth: grid.bordered ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.semantic.colorBorder,
          borderRadius,
        }
      : {
          borderRightWidth: grid.bordered ? StyleSheet.hairlineWidth : 0,
          borderBottomWidth: grid.bordered ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.semantic.colorBorder,
          borderRadius: 0,
        }),
  }
  const iconTextStyle: TextStyle = {
    color: theme.semantic.colorForeground,
    fontFamily: theme.typography.fontFamily,
    fontSize: iconSize,
    lineHeight: iconSize,
  }
  const textDefaultStyle: TextStyle = {
    color: theme.semantic.colorForeground,
    fontFamily: theme.typography.fontFamily,
    fontSize,
    lineHeight,
    textAlign: 'center',
    includeFontPadding: false,
  }
  const badgeTextStyle: TextStyle = {
    color: theme.semantic.colorPrimaryForeground,
    fontFamily: theme.typography.fontFamily,
    fontSize: Math.max(9, theme.components.Badge.fontSize),
    lineHeight: 14,
    fontWeight: '600',
    textAlign: 'center',
  }
  const badgeDefaultStyle =
    badgeModel?.kind === 'dot'
      ? {
          position: 'absolute' as const,
          top: -2,
          right: -4,
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: theme.semantic.colorDanger,
        }
      : {
          position: 'absolute' as const,
          top: -4,
          right: -8,
          minWidth: 16,
          height: 16,
          borderRadius: 8,
          paddingHorizontal: 4,
          backgroundColor: theme.semantic.colorDanger,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
        }
  const badgeNode = badgeModel
    ? createElement(
        View,
        {
          accessible: false,
          pointerEvents: 'none',
          className: badgeClassName,
          style: [badgeDefaultStyle, styles?.badge],
        } as ViewProps & { className?: string },
        badgeModel.kind === 'text'
          ? renderTextContent(badgeModel.text, { style: badgeTextStyle })
          : null,
      )
    : null
  const iconNode = hasIcon
    ? createElement(
        View,
        {
          accessible: false,
          pointerEvents: 'none',
          className: iconClassName,
          style: [
            { position: 'relative', alignItems: 'center', justifyContent: 'center' },
            styles?.icon,
          ],
        } as ViewProps & { className?: string },
        renderTextContent(icon, { style: iconTextStyle }),
        badgeNode,
      )
    : badgeNode
  const textNode = hasText
    ? renderTextContent(resolvedText, {
        className: textClassName,
        style: [textDefaultStyle, styles?.text],
      })
    : null
  const contentNode = createElement(
    View,
    {
      accessible: false,
      className: contentClassName,
      style: [getGridContentStyle(grid.direction, gap), styles?.content],
    } as ViewProps & { className?: string },
    iconNode,
    textNode,
  )

  if (isInteractive) {
    return createElement(
      Pressable,
      {
        ...pressableProps,
        ref,
        disabled: isDisabled,
        onPress: handlePress,
        onLongPress: handleLongPress,
        accessibilityRole: accessibilityRole ?? 'button',
        accessibilityState: { ...accessibilityState, disabled: isDisabled },
        accessibilityLabel:
          accessibilityLabel ?? getPrimitiveText(hasCustomChildren ? children : text),
        className: rootClassName,
        style: ({ pressed }) => [
          rootDefaultStyle,
          pressed && !isDisabled ? { opacity: 0.7 } : undefined,
          styles?.root,
          style,
        ],
        testID,
      } as PressableProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      contentNode,
    )
  }

  return createElement(
    View,
    {
      ...pressableProps,
      ref,
      accessibilityRole,
      accessibilityState,
      accessibilityLabel:
        accessibilityLabel ?? getPrimitiveText(hasCustomChildren ? children : text),
      className: rootClassName,
      style: [rootDefaultStyle, styles?.root, style],
      testID,
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    contentNode,
  )
})

GridItem.displayName = 'GridItem'
