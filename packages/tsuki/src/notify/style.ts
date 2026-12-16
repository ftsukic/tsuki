import { MOTION_EASING } from '../motion/easing'
import type { OverlayTransitionConfig } from '../overlay/transition/types'
import type { ResolvedTheme } from '../theme/types'
import type { NotifyType } from './types'

export const NOTIFY_CLASS_NAMES = {
  root: 'w-full items-center justify-center',
  content: 'w-full flex-row items-center justify-center',
  text: 'text-center',
} as const

export function getNotifyTypeColor(theme: ResolvedTheme, type: NotifyType): string {
  switch (type) {
    case 'success':
      return theme.semantic.colorSuccess
    case 'warning':
      return theme.semantic.colorWarning
    case 'danger':
      return theme.semantic.colorDanger
    case 'primary':
    default:
      return theme.semantic.colorPrimary
  }
}

export function createNotifyTransition(enterDuration = 220): OverlayTransitionConfig {
  const duration =
    typeof enterDuration === 'number' && Number.isFinite(enterDuration) && enterDuration >= 0
      ? enterDuration
      : 220

  return {
    content: {
      preset: 'fade-down',
      enter: { duration, easing: MOTION_EASING.standard },
      exit: { duration: Math.round(duration * 0.72), easing: MOTION_EASING.accelerate },
    },
  }
}
