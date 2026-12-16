import type { ResolvedTheme } from '../theme/types'
import type { ProgressStatus } from './types'

export const PROGRESS_CLASS_NAMES = {
  root: 'w-full flex-row items-center gap-2',
  rootCircle: 'self-start items-center justify-center',
  rail: 'flex-1 overflow-hidden',
  track: 'h-full',
  pivot: 'shrink-0 items-end justify-end',
  pivotCircle: 'absolute items-center justify-center',
  pivotText: 'text-center',
  circle: 'items-center justify-center',
} as const

export function getProgressStatusColor(theme: ResolvedTheme, status: ProgressStatus): string {
  switch (status) {
    case 'success':
      return theme.semantic.colorSuccess
    case 'warning':
      return theme.semantic.colorWarning
    case 'danger':
      return theme.semantic.colorDanger
    case 'normal':
    default:
      return theme.semantic.colorPrimary
  }
}
