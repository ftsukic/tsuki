import { Fragment, createElement, forwardRef, isValidElement, useCallback } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, View } from 'react-native'
import type { GestureResponderEvent, PressableProps, TextStyle, ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { CHROME_MAX_FONT_SIZE_MULTIPLIER, renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { BOTTOM_BAR_ITEM_CLASS_NAMES, getBottomBarItemColor, resolveBottomBarBadge } from './style'
import type { BottomBarItemProps } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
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

export const BottomBarItem = forwardRef<ComponentRef<typeof Pressable>, BottomBarItemProps>(
  function BottomBarItem(
    {
      icon,
      activeIcon,
      label,
      active = false,
      badge,
      badgeMax = 99,
      activeColor,
      inactiveColor,
      disabled = false,
      onPress,
      onLongPress,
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
    const tokens = theme.components.BottomBar
    const iconSize = positiveOr(tokens.iconSize, 22)
    const labelFontSize = positiveOr(tokens.labelFontSize, 11)
    const labelLineHeight = positiveOr(tokens.labelLineHeight, 14)
    const minHeight = positiveOr(tokens.height, 56)
    const resolvedColor = getBottomBarItemColor(theme, active, activeColor, inactiveColor)
    const resolvedIcon = active && activeIcon !== undefined ? activeIcon : icon
    const badgeModel = resolveBottomBarBadge(badge, badgeMax)
    const isDisabled = Boolean(disabled)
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
    const rootClassName = semanticClassName(
      classNames,
      'root',
      BOTTOM_BAR_ITEM_CLASS_NAMES.root,
      className,
    )
    const iconWrapperClassName = semanticClassName(
      classNames,
      'icon',
      BOTTOM_BAR_ITEM_CLASS_NAMES.icon,
    )
    const labelClassName = semanticClassName(classNames, 'label', BOTTOM_BAR_ITEM_CLASS_NAMES.label)
    const badgeClassName = semanticClassName(classNames, 'badge', BOTTOM_BAR_ITEM_CLASS_NAMES.badge)
    const iconTextStyle: TextStyle = {
      color: resolvedColor,
      fontFamily: theme.typography.fontFamily,
      fontSize: iconSize,
      lineHeight: iconSize,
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
            ? renderTextContent(badgeModel.text, {
                maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
                style: badgeTextStyle,
              })
            : null,
        )
      : null
    const hasIcon = isRenderable(resolvedIcon)
    const iconNode =
      hasIcon || badgeModel
        ? createElement(
            View,
            {
              accessible: false,
              pointerEvents: 'none',
              className: iconWrapperClassName,
              style: [
                {
                  position: 'relative',
                  minWidth: iconSize,
                  minHeight: iconSize,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                styles?.icon,
              ],
            } as ViewProps & { className?: string },
            hasIcon
              ? renderTextContent(resolvedIcon, {
                  maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
                  style: iconTextStyle,
                })
              : null,
            badgeNode,
          )
        : null
    const hasLabel = isRenderable(label)
    const labelNode = hasLabel
      ? renderTextContent(label, {
          maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
          className: labelClassName,
          ellipsizeMode: 'tail',
          numberOfLines: 1,
          style: [
            {
              color: resolvedColor,
              fontFamily: theme.typography.fontFamily,
              fontSize: labelFontSize,
              lineHeight: labelLineHeight,
              textAlign: 'center',
              includeFontPadding: false,
              textAlignVertical: 'center',
            },
            styles?.label,
          ],
        })
      : null

    return createElement(
      Pressable,
      {
        ...pressableProps,
        ref,
        accessible: pressableProps.accessible ?? true,
        accessibilityRole: accessibilityRole ?? 'tab',
        accessibilityState: {
          ...accessibilityState,
          selected: Boolean(active),
          disabled: isDisabled,
        },
        accessibilityLabel: accessibilityLabel ?? getPrimitiveText(label),
        disabled: isDisabled,
        onPress: handlePress,
        onLongPress: handleLongPress,
        className: rootClassName,
        style: [
          {
            flex: 1,
            minHeight,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            paddingVertical: 4,
            opacity: isDisabled ? 0.4 : 1,
          },
          styles?.root,
          style,
        ],
        testID,
      } as PressableProps & RefAttributes<ComponentRef<typeof Pressable>> & { className?: string },
      iconNode,
      labelNode,
    )
  },
)

BottomBarItem.displayName = 'BottomBarItem'
