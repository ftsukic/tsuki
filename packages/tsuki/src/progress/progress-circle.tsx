import { createElement } from 'react'
import type { ColorValue } from 'react-native'
import Animated, { useAnimatedProps } from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { Circle, Svg } from 'react-native-svg'
import type { ProgressStrokeLinecap } from './types'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

export interface ProgressCircleProps {
  animatedPercentage: SharedValue<number>
  percentage: number
  size: number
  strokeWidth: number
  color: ColorValue
  trackColor: ColorValue
  strokeLinecap: ProgressStrokeLinecap
}

export function ProgressCircle({
  animatedPercentage,
  percentage,
  size,
  strokeWidth,
  color,
  trackColor,
  strokeLinecap,
}: ProgressCircleProps) {
  const resolvedStrokeWidth = Math.min(Math.max(1, strokeWidth), size)
  const center = size / 2
  const radius = Math.max(0, (size - resolvedStrokeWidth) / 2)
  const circumference = 2 * Math.PI * radius
  const normalizedPercentage = Math.min(100, Math.max(0, percentage))
  const initialOffset = circumference * (1 - normalizedPercentage / 100)
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset:
      circumference * (1 - Math.min(100, Math.max(0, animatedPercentage.value)) / 100),
  }))

  return createElement(
    Svg,
    {
      accessible: false,
      height: size,
      pointerEvents: 'none',
      viewBox: `0 0 ${size} ${size}`,
      width: size,
    },
    createElement(Circle, {
      key: 'track',
      cx: center,
      cy: center,
      fill: 'none',
      originX: center,
      originY: center,
      r: radius,
      rotation: -90,
      stroke: trackColor,
      strokeLinecap,
      strokeWidth: resolvedStrokeWidth,
    }),
    createElement(AnimatedCircle, {
      key: 'progress',
      animatedProps,
      cx: center,
      cy: center,
      fill: 'none',
      originX: center,
      originY: center,
      r: radius,
      rotation: -90,
      stroke: color,
      strokeDasharray: `${circumference} ${circumference}`,
      strokeDashoffset: initialOffset,
      strokeLinecap,
      strokeWidth: resolvedStrokeWidth,
    }),
  )
}
