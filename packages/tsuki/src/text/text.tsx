import { createElement, forwardRef, useContext } from 'react'
import type { ComponentRef } from 'react'
import { Text as RNText } from 'react-native'
import { cn } from '../style/cn'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { TextClassContext } from './context'
import { TEXT_BASE_CLASS, textVariants } from './text-variants'
import type { TextProps } from './types'

export const Text = forwardRef<ComponentRef<typeof RNText>, TextProps>(function Text(
  { children, className, variant, ...nativeProps },
  ref,
) {
  const parentClassName = useContext(TextClassContext)
  const resolvedClassName = variant
    ? cn(TEXT_BASE_CLASS, parentClassName, textVariants({ variant }), className)
    : cn(TEXT_BASE_CLASS, textVariants({ variant: 'body' }), parentClassName, className)
  const props = isHarmony()
    ? {
        ...nativeProps,
        ref,
        style: [resolveClassName(resolvedClassName).text, nativeProps.style],
      }
    : { ...nativeProps, ref, className: resolvedClassName }

  return (
    <TextClassContext.Provider value={resolvedClassName}>
      {createElement(RNText, props, children)}
    </TextClassContext.Provider>
  )
})
