import { createElement, useEffect } from 'react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { createAnimatedComponent, useAnimatedStyle } from 'react-native-reanimated'
import { useMotionConfig } from '../motion/useMotionConfig'
import { useMotionValue } from '../motion/useMotionValue'

const AnimatedView = createAnimatedComponent(View)

export interface SelectionMarkProps {
  children?: ReactNode
  duration: number
  style?: StyleProp<ViewStyle>
  className?: string
  testID?: string
}

export function SelectionMark({
  children,
  duration,
  style,
  className,
  testID,
}: SelectionMarkProps) {
  const { shouldAnimate } = useMotionConfig()
  const { value: progress, animateTo } = useMotionValue(shouldAnimate ? 0 : 1)

  useEffect(() => {
    animateTo(1, { type: 'timing', duration })
  }, [animateTo, duration])

  const animatedStyle = useAnimatedStyle(() => {
    'worklet'

    const current = progress.get()
    return {
      opacity: current,
      transform: [{ scale: 0.6 + 0.4 * current }],
    }
  })

  return createElement(
    AnimatedView,
    {
      pointerEvents: 'none',
      className,
      testID,
      style: [style, animatedStyle],
    } as Record<string, unknown>,
    children,
  )
}
