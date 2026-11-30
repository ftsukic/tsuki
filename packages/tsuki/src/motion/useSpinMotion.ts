import { useEffect } from 'react'
import { cancelAnimation, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import type { AnimatedStyle } from 'react-native-reanimated'
import { createMotionSpin } from './animation'
import { useMotionConfig } from './useMotionConfig'

export function useSpinMotion(duration: number): { animatedStyle: AnimatedStyle<object> } {
  const rotation = useSharedValue(0)
  const { durationScale, shouldAnimate } = useMotionConfig()
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}deg` }],
  }))

  useEffect(() => {
    cancelAnimation(rotation)
    rotation.set(0)

    if (!shouldAnimate) return () => cancelAnimation(rotation)

    const animation = createMotionSpin(duration, durationScale)
    if (animation !== null) rotation.set(animation)

    return () => cancelAnimation(rotation)
  }, [duration, durationScale, rotation, shouldAnimate])

  return { animatedStyle }
}
