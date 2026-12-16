import type { ViewStyle } from 'react-native'

export const FLOATING_PANEL_CLASS_NAMES = {
  container: 'absolute left-0 right-0',
  root: 'overflow-hidden',
  header: 'items-center justify-center',
  bar: 'self-center',
  content: '',
} as const

export const FLOATING_PANEL_SPRING = {
  damping: 24,
  stiffness: 260,
  mass: 1,
}

export function floatingPanelEase(value: number) {
  'worklet'
  return value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2
}

export function getFloatingPanelContainerStyle(
  placement: 'top' | 'bottom',
  bottomOffset: number,
): ViewStyle {
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    ...(placement === 'bottom' ? { bottom: bottomOffset } : { top: 0 }),
    zIndex: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: placement === 'bottom' ? -4 : 4 },
    elevation: 8,
  }
}
