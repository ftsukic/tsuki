import type { ColorValue } from 'react-native'
import type { ResolvedTheme } from '../theme/types'
import type { NoticeBarTone } from './types'

export const NOTICE_BAR_CLASS_NAMES = {
  root: 'w-full flex-row items-center rounded-lg',
  body: 'min-w-0 flex-1 flex-row items-center gap-2',
  content: 'min-w-0 flex-1 overflow-hidden',
  text: 'text-left',
  leftIcon: 'shrink-0 items-center justify-center',
  rightIcon: 'ml-2 shrink-0 items-center justify-center',
  closeAction: 'ml-2 shrink-0 items-center justify-center p-1',
} as const

export const DEFAULT_NOTICE_BAR_SPEED = 60
export const DEFAULT_NOTICE_BAR_DELAY = 1000

const LIGHT_TONE_BACKGROUNDS: Record<NoticeBarTone, string> = {
  warning: '#FFF7E8',
  danger: '#FFE7E6',
  info: '#E8F3FF',
  success: '#E8FFEA',
}

const DARK_TONE_BACKGROUNDS: Record<NoticeBarTone, string> = {
  warning: '#3A2A17',
  danger: '#3B2020',
  info: '#182A45',
  success: '#18311F',
}

export function normalizeNoticeBarSpeed(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : DEFAULT_NOTICE_BAR_SPEED
}

export function normalizeNoticeBarDelay(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_NOTICE_BAR_DELAY
  return Math.max(0, value)
}

export function getNoticeBarToneColor(theme: ResolvedTheme, tone: NoticeBarTone): string {
  switch (tone) {
    case 'danger':
      return theme.semantic.colorDanger
    case 'info':
      return theme.semantic.colorPrimary
    case 'success':
      return theme.semantic.colorSuccess
    case 'warning':
    default:
      return theme.semantic.colorWarning
  }
}

export function getNoticeBarToneColors(
  theme: ResolvedTheme,
  tone: NoticeBarTone,
  color?: ColorValue,
  backgroundColor?: ColorValue,
): { color: ColorValue; backgroundColor: ColorValue } {
  const backgrounds = theme.scheme === 'dark' ? DARK_TONE_BACKGROUNDS : LIGHT_TONE_BACKGROUNDS
  return {
    color: color ?? getNoticeBarToneColor(theme, tone),
    backgroundColor: backgroundColor ?? backgrounds[tone] ?? backgrounds.warning,
  }
}
