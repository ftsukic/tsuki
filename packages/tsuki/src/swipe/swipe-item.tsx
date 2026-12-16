import { createElement, forwardRef } from 'react'
import type { ComponentRef } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { renderTextContent } from '../text/render-text'
import type { SwipeItemProps } from './types'

export const SwipeItem = forwardRef<ComponentRef<typeof View>, SwipeItemProps>(function SwipeItem(
  { children, className, style, ...viewProps },
  ref,
) {
  return createElement(
    View,
    {
      ...viewProps,
      ref,
      className,
      style,
    } as ViewProps & { className?: string },
    renderTextContent(children),
  )
})

SwipeItem.displayName = 'SwipeItem'
