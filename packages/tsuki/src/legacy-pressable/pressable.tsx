import { forwardRef } from 'react'
import type { ComponentRef } from 'react'
import { Pressable as NativePressable } from 'react-native'
import type { PressableProps } from './types'

/**
 * @deprecated Import `Pressable` from `react-native` instead. Thin wrapper over
 * the React Native Pressable that preserves `onPress`, `hitSlop`, `disabled`
 * and every other native prop.
 */
export const Pressable = forwardRef<ComponentRef<typeof NativePressable>, PressableProps>(
  function Pressable(props, ref) {
    return <NativePressable {...props} ref={ref} />
  },
)

Pressable.displayName = 'Pressable'
