import { createElement, forwardRef } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import type { FlexProps } from './types'

/**
 * @deprecated Use `View` with `flexDirection`/`gap` styles instead. Thin
 * layout wrapper retained for beta.1 consumers.
 */
export const Flex = forwardRef<ComponentRef<typeof View>, FlexProps>(function Flex(
  {
    align,
    className,
    direction = 'row',
    flexDirection,
    gap,
    justify,
    style,
    wrap = false,
    ...viewProps
  },
  ref,
) {
  const layoutStyle = {
    alignItems: align,
    flexDirection: flexDirection ?? direction,
    flexWrap: wrap ? 'wrap' : 'nowrap',
    gap,
    justifyContent: justify,
  }
  const rootProps = {
    ...viewProps,
    ref,
    ...(isHarmony()
      ? { style: [layoutStyle, resolveClassName(className).view, style] }
      : { className, style: [layoutStyle, style] }),
  } as ViewProps & RefAttributes<ComponentRef<typeof View>>

  return createElement(View, rootProps)
})

Flex.displayName = 'Flex'
