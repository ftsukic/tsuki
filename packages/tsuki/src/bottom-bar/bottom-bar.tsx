import { createElement, forwardRef, useContext } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { BottomBarItem } from './bottom-bar-item'
import { BOTTOM_BAR_CLASS_NAMES } from './style'
import type { BottomBarProps } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

const BottomBarRoot = forwardRef<ComponentRef<typeof View>, BottomBarProps>(function BottomBar(
  {
    children,
    safeAreaInsetBottom = true,
    bordered = true,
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
  const tokens = theme.components.BottomBar
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const bottomInset = safeAreaInsetBottom ? Math.max(0, safeAreaInsets?.bottom ?? 0) : 0
  const height = positiveOr(tokens.height, 56)
  const paddingHorizontal = nonNegativeOr(tokens.paddingHorizontal, 12)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    BOTTOM_BAR_CLASS_NAMES.root,
    className,
  )
  const contentClassName = semanticClassName(classNames, 'content', BOTTOM_BAR_CLASS_NAMES.content)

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
          backgroundColor: backgroundColor ?? theme.semantic.colorSurfaceElevated,
          borderTopWidth: bordered ? StyleSheet.hairlineWidth : 0,
          borderTopColor: theme.semantic.colorBorder,
          paddingBottom: bottomInset,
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
            minHeight: height,
            paddingHorizontal,
            flexDirection: 'row',
            alignItems: 'center',
          },
          styles?.content,
        ],
        testID: testID ? `${testID}-content` : undefined,
      } as ViewProps & { className?: string },
      renderTextContent(children),
    ),
  )
})

BottomBarRoot.displayName = 'BottomBar'

export const BottomBar = Object.assign(BottomBarRoot, { Item: BottomBarItem })
