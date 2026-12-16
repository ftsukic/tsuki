import { Easing } from 'react-native-reanimated'

export const MOTION_EASING = {
  // A worklet-friendly function can be copied to the UI runtime directly.
  // Easing.bezier returns a factory object with a nested function closure,
  // which is less reliable when captured by a worklet in Reanimated 4.
  standard: Easing.bezierFn(0.34, 0.69, 0.1, 1),
  swipeOpen: Easing.bezierFn(0.2, 0.8, 0.32, 1.28),
  decelerate: Easing.bezierFn(0.4, 0.8, 0.74, 1),
  accelerate: Easing.bezierFn(0.26, 0, 0.6, 0.2),
  overshoot: Easing.bezierFn(0.3, 1.3, 0.3, 1),
} as const

export const DEFAULT_MOTION_EASING = MOTION_EASING.standard
