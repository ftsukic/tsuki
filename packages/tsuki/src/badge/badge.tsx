import { Children, createElement, forwardRef, useState } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { LayoutChangeEvent, ViewProps } from 'react-native'
import { CHROME_MAX_FONT_SIZE_MULTIPLIER, renderTextContent } from '../text/render-text'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import {
  BADGE_BORDER_CLASS_NAME,
  BADGE_CONTENT_CLASS_NAME,
  BADGE_DOT_CLASS_NAME,
  BADGE_INDICATOR_CLASS_NAME,
  BADGE_ROOT_CLASS_NAME,
  getBadgeIndicatorPositionStyle,
} from './style'
import type { BadgeProps } from './types'

function hasRenderableContent(value: BadgeProps['text']): boolean {
  return Children.toArray(value).some((child) => child !== '')
}

export const Badge = forwardRef<ComponentRef<typeof View>, BadgeProps>(function Badge(
  {
    children,
    count,
    text,
    dot = false,
    maxCount = 99,
    showZero = false,
    color,
    bordered = false,
    offset,
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const hasChildren = Children.toArray(children).some((child) => child !== '')
  const validMaxCount = Number.isFinite(maxCount) && maxCount >= 0 ? maxCount : 99
  const validCount = typeof count === 'number' && Number.isFinite(count) ? count : undefined
  const displayCount =
    validCount !== undefined && validCount > validMaxCount ? `${validMaxCount}+` : validCount
  const displayValue = text !== undefined ? text : displayCount
  const hasText = hasRenderableContent(displayValue)
  const isVisible = dot || (hasText && !(validCount === 0 && !showZero && text === undefined))
  const accessibleText =
    typeof displayValue === 'string' ||
    typeof displayValue === 'number' ||
    typeof displayValue === 'bigint'
      ? String(displayValue)
      : undefined
  const [layout, setLayout] = useState<{ width: number; height: number }>()
  const indicatorClassName = semanticClassName(classNames, 'indicator', [
    BADGE_INDICATOR_CLASS_NAME,
    dot ? BADGE_DOT_CLASS_NAME : undefined,
    bordered ? BADGE_BORDER_CLASS_NAME : undefined,
  ])
  const rootClassName = semanticClassName(classNames, 'root', BADGE_ROOT_CLASS_NAME, className)
  const contentClassName = semanticClassName(classNames, 'content', BADGE_CONTENT_CLASS_NAME)
  const handleIndicatorLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    if (!Number.isFinite(width) || !Number.isFinite(height)) return
    setLayout((current) =>
      current?.width === width && current.height === height ? current : { width, height },
    )
  }

  if (!hasChildren && !isVisible) return null

  const indicator = isVisible
    ? createElement(
        View,
        {
          testID: viewProps.testID ? `${viewProps.testID}-indicator` : undefined,
          pointerEvents: 'none',
          onLayout: hasChildren ? handleIndicatorLayout : undefined,
          accessible: dot || accessibleText !== undefined,
          accessibilityRole: dot || accessibleText !== undefined ? 'text' : undefined,
          accessibilityLabel:
            viewProps.accessibilityLabel ?? (dot ? 'Notification' : accessibleText),
          className: indicatorClassName,
          style: [
            getBadgeIndicatorPositionStyle(hasChildren, layout, offset),
            color === undefined ? undefined : { backgroundColor: color },
            styles?.indicator,
          ],
        } as ViewProps & { className?: string },
        dot
          ? null
          : renderTextContent(displayValue, {
              accessible: false,
              className: contentClassName,
              maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
              style: theme.typography.fontFamily
                ? [{ fontFamily: theme.typography.fontFamily }, styles?.content]
                : styles?.content,
            }),
      )
    : null

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      className: rootClassName,
      style: [{ position: 'relative', alignSelf: 'flex-start' }, styles?.root, style],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    renderTextContent(children),
    indicator,
  )
})

Badge.displayName = 'Badge'
