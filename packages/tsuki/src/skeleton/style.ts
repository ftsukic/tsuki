import type { DimensionValue } from 'react-native'

export const SKELETON_CLASS_NAMES = {
  root: 'w-full',
  avatar: '',
  content: 'min-w-0 flex-1',
  title: '',
  paragraph: 'w-full',
  row: '',
} as const

export const SKELETON_MAX_ROWS = 32
export const SKELETON_DEFAULT_LAST_ROW_WIDTH: DimensionValue = '60%'
export const SKELETON_DEFAULT_ROW_WIDTH: DimensionValue = '100%'

export function normalizeSkeletonRowCount(row: number | undefined): number {
  if (typeof row !== 'number' || !Number.isFinite(row) || row <= 0) return 0
  return Math.min(SKELETON_MAX_ROWS, Math.floor(row))
}

export function resolveSkeletonRowWidth(
  rowWidth: DimensionValue | readonly DimensionValue[] | undefined,
  index: number,
  rowCount: number,
): DimensionValue {
  const fallback =
    index === rowCount - 1 ? SKELETON_DEFAULT_LAST_ROW_WIDTH : SKELETON_DEFAULT_ROW_WIDTH
  if (Array.isArray(rowWidth)) {
    return (rowWidth as readonly DimensionValue[])[index] ?? fallback
  }
  if (rowWidth === undefined) return fallback
  return rowWidth as DimensionValue
}
