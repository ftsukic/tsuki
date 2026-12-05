import { createElement } from 'react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { StyleProp, TextStyle } from 'react-native'
import { renderTextContent } from '../text/render-text'

export function renderSelectionLabel(
  children: ReactNode,
  labelStyle: StyleProp<TextStyle>,
  options?: { numberOfLines?: number },
): ReactNode {
  const numberOfLines = options?.numberOfLines

  if (Array.isArray(children)) {
    return createElement(
      View,
      { style: { flexShrink: 1 } },
      renderTextContent(children, { numberOfLines, style: labelStyle }),
    )
  }

  if (
    typeof children === 'string' ||
    typeof children === 'number' ||
    typeof children === 'bigint'
  ) {
    return children === ''
      ? null
      : renderTextContent(children, { numberOfLines, style: labelStyle })
  }

  if (children == null || typeof children === 'boolean') return null

  return createElement(View, { style: { flexShrink: 1 } }, children)
}
