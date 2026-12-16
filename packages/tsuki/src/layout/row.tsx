import { createElement, forwardRef, useMemo } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { RowContext } from './context'
import { normalizeGutter, ROW_CLASS_NAMES } from './style'
import type { RowProps } from './types'

export const Row = forwardRef<ComponentRef<typeof View>, RowProps>(function Row(
  {
    children,
    gutter,
    wrap = true,
    justify = 'flex-start',
    align = 'stretch',
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const [horizontalGutter, verticalGutter] = useMemo(() => normalizeGutter(gutter), [gutter])
  const contextValue = useMemo<readonly [number, number]>(
    () => [horizontalGutter, verticalGutter],
    [horizontalGutter, verticalGutter],
  )
  const rootClassName = semanticClassName(classNames, 'root', ROW_CLASS_NAMES.root, className)

  return createElement(
    RowContext.Provider,
    { value: contextValue },
    createElement(
      View,
      {
        ...viewProps,
        ref,
        className: rootClassName || undefined,
        style: [
          {
            flexDirection: 'row',
            flexWrap: wrap ? 'wrap' : 'nowrap',
            justifyContent: justify,
            alignItems: align,
            ...(horizontalGutter > 0 ? { marginHorizontal: -(horizontalGutter / 2) } : undefined),
            ...(verticalGutter > 0 ? { marginVertical: -(verticalGutter / 2) } : undefined),
          },
          styles?.root,
          style,
        ],
      } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      children,
    ),
  )
})

Row.displayName = 'Row'
