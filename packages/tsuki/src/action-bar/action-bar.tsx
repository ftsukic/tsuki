import { createElement, forwardRef, useContext } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { ACTION_BAR_CLASS_NAMES } from './style'
import type { ActionBarProps } from './types'

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

export const ActionBar = forwardRef<ComponentRef<typeof View>, ActionBarProps>(function ActionBar(
  {
    children,
    safeAreaInsetBottom = true,
    bordered = true,
    shadow = false,
    gap,
    backgroundColor,
    className,
    classNames,
    style,
    styles,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.ActionBar
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const bottomInset = safeAreaInsetBottom ? Math.max(0, safeAreaInsets?.bottom ?? 0) : 0
  const resolvedGap = nonNegativeOr(gap, nonNegativeOr(tokens.gap, 12))
  const rootClassName = semanticClassName(
    classNames,
    'root',
    ACTION_BAR_CLASS_NAMES.root,
    className,
  )
  const contentClassName = semanticClassName(classNames, 'content', ACTION_BAR_CLASS_NAMES.content)

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      className: rootClassName,
      style: [
        {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: backgroundColor ?? tokens.backgroundColor,
          borderTopWidth: bordered ? StyleSheet.hairlineWidth : 0,
          borderTopColor: tokens.borderColor,
          paddingHorizontal: nonNegativeOr(tokens.paddingHorizontal, 16),
          paddingTop: nonNegativeOr(tokens.paddingTop, 8),
          paddingBottom: nonNegativeOr(tokens.paddingBottom, 8) + bottomInset,
          ...(shadow
            ? {
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: -1 },
                shadowOpacity: 0.08,
                shadowRadius: 2,
                elevation: 2,
              }
            : {}),
        },
        styles?.root,
        style,
      ],
      testID,
    } as ViewProps & { className?: string },
    createElement(
      View,
      {
        className: contentClassName,
        style: [
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: resolvedGap,
          },
          styles?.content,
        ],
        testID: testID ? `${testID}-content` : undefined,
      } as ViewProps & { className?: string },
      renderTextContent(children),
    ),
  )
})

ActionBar.displayName = 'ActionBar'
