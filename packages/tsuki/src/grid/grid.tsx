import { Children, createElement, forwardRef, useMemo } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import { GridContext } from './context'
import { GridItem } from './grid-item'
import { GRID_CLASS_NAMES, normalizeGridColumnNum, normalizeGridGutter } from './style'
import type { GridProps } from './types'

const GridRoot = forwardRef<ComponentRef<typeof View>, GridProps>(function Grid(
  {
    children,
    columnNum = 4,
    gutter = 0,
    square = false,
    bordered = true,
    center = true,
    direction = 'vertical',
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const resolvedColumnNum = normalizeGridColumnNum(columnNum)
  const resolvedGutter = normalizeGridGutter(gutter)
  const halfGutter = resolvedGutter / 2
  const items = Children.toArray(children)
  const contextValue = useMemo(
    () => ({
      bordered,
      center,
      columnNum: resolvedColumnNum,
      gutter: resolvedGutter,
      square,
      direction,
    }),
    [bordered, center, direction, resolvedColumnNum, resolvedGutter, square],
  )
  const rootClassName = semanticClassName(classNames, 'root', GRID_CLASS_NAMES.root, className)

  return createElement(
    GridContext.Provider,
    { value: contextValue },
    createElement(
      View,
      {
        ...viewProps,
        ref,
        className: rootClassName,
        style: [
          {
            alignSelf: 'stretch',
            ...(resolvedGutter === 0
              ? {
                  borderTopWidth: bordered ? StyleSheet.hairlineWidth : 0,
                  borderLeftWidth: bordered ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: theme.semantic.colorBorder,
                  borderLeftColor: theme.semantic.colorBorder,
                }
              : undefined),
          },
          styles?.root,
          style,
        ],
      } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      createElement(
        View,
        {
          accessible: false,
          style: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            minWidth: 0,
            marginHorizontal: -halfGutter,
            marginVertical: -halfGutter,
          },
        } as ViewProps,
        ...items.map((item, index) =>
          createElement(
            View,
            {
              key: index,
              accessible: false,
              style: {
                width: `${100 / resolvedColumnNum}%`,
                flexBasis: `${100 / resolvedColumnNum}%`,
                flexGrow: 0,
                flexShrink: 0,
                minWidth: 0,
                paddingHorizontal: halfGutter,
                paddingVertical: halfGutter,
              },
            } as ViewProps,
            item,
          ),
        ),
      ),
    ),
  )
})

GridRoot.displayName = 'Grid'

export const Grid = Object.assign(GridRoot, { Item: GridItem })
