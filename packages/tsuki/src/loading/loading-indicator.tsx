import { createElement } from 'react'
import { createAnimatedComponent } from 'react-native-reanimated'
import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native'
import { View, View as RNView } from 'react-native'
import { Circle, Svg } from 'react-native-svg'
import { useSpinMotion } from '../motion/useSpinMotion'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'

const AnimatedView = createAnimatedComponent(RNView)
const SPINNER_SEGMENT_COUNT = 8

function resolveHarmonyStyle(className?: string): ViewStyle | undefined {
  return isHarmony() ? resolveClassName(className).view : undefined
}

interface LoadingIndicatorProps {
  size: number
  color: ColorValue
  duration: number
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

export function CircularIndicator({
  size,
  color,
  duration,
  className,
  style,
  testID,
}: LoadingIndicatorProps) {
  const { animatedStyle } = useSpinMotion(duration)
  const strokeWidth = Math.max(1.5, size * 0.1)
  const center = size / 2
  const radius = Math.max(0, center - strokeWidth / 2)
  const circumference = 2 * Math.PI * radius
  const arcLength = circumference * 0.72

  return createElement(
    View,
    {
      accessible: false,
      ...(isHarmony() ? {} : { className }),
      pointerEvents: 'none',
      style: [{ width: size, height: size }, resolveHarmonyStyle(className), style],
      testID,
    } as ViewProps & { className?: string },
    createElement(
      AnimatedView,
      {
        accessible: false,
        pointerEvents: 'none',
        style: [{ width: '100%', height: '100%' }, animatedStyle],
      },
      <Svg
        accessible={false}
        height={size}
        pointerEvents="none"
        viewBox={`0 0 ${size} ${size}`}
        width={size}
      >
        <Circle
          cx={center}
          cy={center}
          fill="none"
          r={radius}
          stroke={color}
          strokeDasharray={[arcLength, circumference - arcLength]}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </Svg>,
    ),
  )
}

export function SpinnerIndicator({
  size,
  color,
  duration,
  className,
  style,
  testID,
}: LoadingIndicatorProps) {
  const { animatedStyle } = useSpinMotion(duration)
  const center = size / 2
  const segmentWidth = Math.max(1.5, size * 0.09)
  const segmentHeight = size * 0.24
  const segmentRadius = size * 0.3

  return createElement(
    View,
    {
      accessible: false,
      ...(isHarmony() ? {} : { className }),
      pointerEvents: 'none',
      style: [{ width: size, height: size }, resolveHarmonyStyle(className), style],
      testID,
    } as ViewProps & { className?: string },
    createElement(
      AnimatedView,
      {
        accessible: false,
        pointerEvents: 'none',
        style: [{ width: '100%', height: '100%' }, animatedStyle],
      },
      ...Array.from({ length: SPINNER_SEGMENT_COUNT }, (_, index) => {
        const angle = (index / SPINNER_SEGMENT_COUNT) * Math.PI * 2
        const segmentCenterX = center + Math.sin(angle) * segmentRadius
        const segmentCenterY = center - Math.cos(angle) * segmentRadius

        return createElement(RNView, {
          key: index,
          accessible: false,
          pointerEvents: 'none',
          style: {
            position: 'absolute',
            left: segmentCenterX - segmentWidth / 2,
            top: segmentCenterY - segmentHeight / 2,
            width: segmentWidth,
            height: segmentHeight,
            borderRadius: segmentWidth / 2,
            backgroundColor: color,
            opacity: 1 - (index / SPINNER_SEGMENT_COUNT) * 0.75,
            transform: [{ rotate: `${index * (360 / SPINNER_SEGMENT_COUNT)}deg` }],
          },
        })
      }),
    ),
  )
}
