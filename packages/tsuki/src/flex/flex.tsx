import { createElement, forwardRef } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import type { FlexProps } from './types'

/**
 * @deprecated Use `View` with `flexDirection`/`gap` styles instead. Thin
 * layout wrapper retained for beta.1 consumers.
 */
export const Flex = forwardRef<ComponentRef<typeof View>, FlexProps>(function Flex(
  { align, direction = 'row', flexDirection, gap, justify, style, wrap = false, ...viewProps },
  ref,
) {
  const rootProps = {
    ...viewProps,
    ref,
    style: [
      {
        alignItems: align,
        flexDirection: flexDirection ?? direction,
        flexWrap: wrap ? 'wrap' : 'nowrap',
        gap,
        justifyContent: justify,
      },
      style,
    ],
  } as ViewProps & RefAttributes<ComponentRef<typeof View>>

  return createElement(View, rootProps)
})

Flex.displayName = 'Flex'
