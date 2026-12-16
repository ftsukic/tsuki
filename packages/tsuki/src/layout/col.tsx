import { createElement, forwardRef } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useRowGutter } from './context'
import { COL_CLASS_NAMES, LAYOUT_GRID_COLUMNS, normalizeOffset, normalizeSpan } from './style'
import type { ColProps } from './types'

export const Col = forwardRef<ComponentRef<typeof View>, ColProps>(function Col(
  { children, span, offset = 0, className, classNames, style, styles, testID, ...viewProps },
  ref,
) {
  const [horizontalGutter, verticalGutter] = useRowGutter()
  const resolvedSpan = normalizeSpan(span)
  const resolvedOffset = normalizeOffset(offset)

  if (resolvedSpan === 0) return null

  const rootClassName = semanticClassName(classNames, 'root', COL_CLASS_NAMES.root, className)
  const contentClassName = semanticClassName(classNames, 'content', COL_CLASS_NAMES.content)
  const widthStyle =
    resolvedSpan === undefined
      ? { flex: 1, minWidth: 0 }
      : {
          width: `${(resolvedSpan / LAYOUT_GRID_COLUMNS) * 100}%`,
          flexShrink: 0,
        }

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      testID,
      className: rootClassName || undefined,
      style: [
        {
          ...widthStyle,
          marginLeft: `${(resolvedOffset / LAYOUT_GRID_COLUMNS) * 100}%`,
          ...(horizontalGutter > 0 ? { paddingHorizontal: horizontalGutter / 2 } : undefined),
          ...(verticalGutter > 0 ? { paddingVertical: verticalGutter / 2 } : undefined),
        },
        styles?.root,
        style,
      ],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    createElement(
      View,
      {
        className: contentClassName || undefined,
        testID: testID ? `${testID}-content` : undefined,
        style: [{ flexGrow: 1, flexShrink: 1, minWidth: 0 }, styles?.content],
      } as ViewProps & { className?: string },
      renderTextContent(children),
    ),
  )
})

Col.displayName = 'Col'
