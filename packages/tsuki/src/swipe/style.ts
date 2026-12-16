import type { ViewStyle } from 'react-native'

export const SWIPE_CLASS_NAMES = {
  root: 'relative overflow-hidden',
  track: '',
  item: '',
  indicators: 'absolute items-center justify-center',
  indicator: '',
  activeIndicator: '',
} as const

export const SWIPE_DEFAULT_HEIGHT = 120
export const SWIPE_LOCK_DISTANCE = 10
export const SWIPE_VELOCITY_THRESHOLD = 250

export function normalizeSwipeDuration(value: number | undefined, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return typeof fallback === 'number' && Number.isFinite(fallback) && fallback >= 0
      ? fallback
      : 300
  }
  return value
}

export function getSwipeIndicatorsStyle(vertical: boolean, gap: number, offset: number): ViewStyle {
  if (vertical) {
    return {
      position: 'absolute',
      right: offset,
      top: 0,
      bottom: 0,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap,
    }
  }
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: offset,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap,
  }
}
