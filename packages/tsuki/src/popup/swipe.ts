import type { PopupPosition, PopupSwipeDirection } from './types'

export const MAX_SWIPE_OVERDRAG = 24

export function resolveAllowedSwipeDirections(
  position: PopupPosition,
  allowSwipeDirections?: PopupSwipeDirection | PopupSwipeDirection[],
): PopupSwipeDirection[] {
  'worklet'

  if (allowSwipeDirections === undefined) {
    switch (position) {
      case 'top':
        return ['top']
      case 'left':
        return ['left']
      case 'right':
        return ['right']
      case 'center':
      case 'bottom':
      default:
        return ['bottom']
    }
  }

  if (typeof allowSwipeDirections === 'string') return [allowSwipeDirections]

  const unique: PopupSwipeDirection[] = []
  for (const direction of allowSwipeDirections) {
    if (!unique.includes(direction)) unique.push(direction)
  }
  return unique
}

export function resolveSwipeAxis(
  directions: readonly PopupSwipeDirection[],
): 'vertical' | 'horizontal' | 'auto' | 'none' {
  'worklet'

  if (directions.length === 0) return 'none'
  let vertical = false
  let horizontal = false
  for (const direction of directions) {
    if (direction === 'top' || direction === 'bottom') vertical = true
    else horizontal = true
  }
  if (vertical && horizontal) return 'auto'
  return vertical ? 'vertical' : 'horizontal'
}

export function resolveSwipeOffset({
  translationX,
  translationY,
  lockedAxis,
  directions,
  resistance,
  maxOverdrag = 24,
}: {
  translationX: number
  translationY: number
  lockedAxis: -1 | 0 | 1
  directions: readonly PopupSwipeDirection[]
  resistance: number
  maxOverdrag?: number
}): { x: number; y: number } {
  'worklet'

  if (lockedAxis === 0) return { x: 0, y: 0 }

  const translation = lockedAxis === 1 ? translationX : translationY
  const direction: PopupSwipeDirection | null =
    lockedAxis === 1
      ? translation > 0
        ? 'right'
        : translation < 0
          ? 'left'
          : null
      : translation > 0
        ? 'bottom'
        : translation < 0
          ? 'top'
          : null

  if (direction === null || directions.includes(direction)) {
    return lockedAxis === 1 ? { x: translation, y: 0 } : { x: 0, y: translation }
  }

  const damped = translation * (1 - Math.max(0, Math.min(1, resistance)))
  const limit = Math.max(0, maxOverdrag)
  const clampedOffset = Math.max(-limit, Math.min(limit, damped))
  const offset = clampedOffset === 0 ? 0 : clampedOffset
  return lockedAxis === 1 ? { x: offset, y: 0 } : { x: 0, y: offset }
}

export function resolveDistanceThreshold(distanceToClose: number, axisSize: number): number {
  'worklet'

  const normalized = Number.isFinite(distanceToClose) && distanceToClose > 0 ? distanceToClose : 0.3
  if (normalized <= 1) {
    const size = Number.isFinite(axisSize) && axisSize > 0 ? axisSize : 0
    return Math.max(1, size * normalized)
  }
  return normalized
}

export function shouldCommitSwipeClose({
  offsetX,
  offsetY,
  velocityX,
  velocityY,
  lockedAxis,
  directions,
  width,
  height,
  distanceToClose,
  speedToClose,
}: {
  offsetX: number
  offsetY: number
  velocityX: number
  velocityY: number
  lockedAxis: -1 | 0 | 1
  directions: readonly PopupSwipeDirection[]
  width: number
  height: number
  distanceToClose: number
  speedToClose: number
}): PopupSwipeDirection | null {
  'worklet'

  if (lockedAxis === 0) return null

  let direction: PopupSwipeDirection | null = null
  let distance = 0
  let velocity = 0
  let axisSize = 0
  if (lockedAxis === 1) {
    if (offsetX > 0) {
      direction = 'right'
      distance = offsetX
      velocity = velocityX
      axisSize = width
    } else if (offsetX < 0) {
      direction = 'left'
      distance = -offsetX
      velocity = -velocityX
      axisSize = width
    }
  } else if (offsetY > 0) {
    direction = 'bottom'
    distance = offsetY
    velocity = velocityY
    axisSize = height
  } else if (offsetY < 0) {
    direction = 'top'
    distance = -offsetY
    velocity = -velocityY
    axisSize = height
  }

  if (direction === null || !directions.includes(direction)) return null
  if (
    distance >= resolveDistanceThreshold(distanceToClose, axisSize) ||
    (distance > 0 && velocity >= speedToClose)
  ) {
    return direction
  }
  return null
}

export function resolveSwipeExitTarget(
  direction: PopupSwipeDirection,
  width: number,
  height: number,
): { x: number; y: number } {
  'worklet'

  switch (direction) {
    case 'top':
      return { x: 0, y: -height }
    case 'bottom':
      return { x: 0, y: height }
    case 'left':
      return { x: -width, y: 0 }
    case 'right':
      return { x: width, y: 0 }
  }
}

export function resolveSwipeDragRatio(
  offsetX: number,
  offsetY: number,
  width: number,
  height: number,
): number {
  'worklet'

  const ratio = Math.max(
    width > 0 ? Math.abs(offsetX) / width : 0,
    height > 0 ? Math.abs(offsetY) / height : 0,
  )
  return Math.max(0, Math.min(1, ratio))
}
