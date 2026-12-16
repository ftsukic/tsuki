import type { ColorValue } from 'react-native'
import type { ResolvedTheme } from '../theme/types'

export const BOTTOM_BAR_CLASS_NAMES = {
  root: 'w-full',
  content: 'flex-row items-center',
} as const

export const BOTTOM_BAR_ITEM_CLASS_NAMES = {
  root: 'items-center justify-center',
  icon: 'relative items-center justify-center',
  label: 'text-center',
  badge: 'absolute items-center justify-center',
} as const

export type BottomBarBadgeModel = { kind: 'dot' } | { kind: 'text'; text: string }

export function resolveBottomBarBadge(
  badge: number | string | boolean | undefined | null,
  badgeMax: number | undefined,
): BottomBarBadgeModel | null {
  if (badge === undefined || badge === null || badge === false) return null
  if (badge === true) return { kind: 'dot' }
  if (typeof badge === 'number') {
    if (!Number.isFinite(badge) || badge <= 0) return null
    const max =
      typeof badgeMax === 'number' && Number.isFinite(badgeMax) && badgeMax >= 0
        ? Math.floor(badgeMax)
        : 99
    return { kind: 'text', text: badge > max ? `${max}+` : String(badge) }
  }
  if (typeof badge === 'string')
    return badge.trim().length > 0 ? { kind: 'text', text: badge } : null
  return null
}

export function getBottomBarItemColor(
  theme: ResolvedTheme,
  active: boolean,
  activeColor?: ColorValue,
  inactiveColor?: ColorValue,
): ColorValue {
  return active
    ? (activeColor ?? theme.semantic.colorPrimary)
    : (inactiveColor ?? theme.semantic.colorMuted)
}
