import type { ViewStyle } from 'react-native'
import type { GridDirection } from './types'

export const GRID_CLASS_NAMES = {
  root: 'w-full',
} as const

export const GRID_ITEM_CLASS_NAMES = {
  root: '',
  content: 'items-center justify-center',
  icon: 'items-center justify-center',
  text: 'text-center',
  badge: 'absolute items-center justify-center',
} as const

export const GRID_DEFAULT_COLUMNS = 4

export function normalizeGridColumnNum(columnNum: number | undefined): number {
  if (typeof columnNum !== 'number' || !Number.isFinite(columnNum) || columnNum <= 0) {
    return GRID_DEFAULT_COLUMNS
  }
  return Math.max(1, Math.floor(columnNum))
}

export function normalizeGridGutter(gutter: number | undefined): number {
  if (typeof gutter !== 'number' || !Number.isFinite(gutter) || gutter < 0) return 0
  return gutter
}

export function getGridContentStyle(direction: GridDirection, gap: number): ViewStyle {
  return {
    position: 'relative',
    flexDirection: direction === 'horizontal' ? 'row' : 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap,
  }
}

export type GridBadgeModel = { kind: 'dot' } | { kind: 'text'; text: string }

export function resolveGridBadge(
  badge: number | string | boolean | undefined | null,
  badgeMax: number | undefined,
): GridBadgeModel | null {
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
