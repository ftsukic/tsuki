export const LAYOUT_GRID_COLUMNS = 24

export const ROW_CLASS_NAMES = {
  root: '',
} as const

export const COL_CLASS_NAMES = {
  root: '',
  content: '',
} as const

function nonNegativeGutter(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

export function normalizeGutter(gutter: unknown): [number, number] {
  if (Array.isArray(gutter)) {
    return [nonNegativeGutter(gutter[0]), nonNegativeGutter(gutter[1])]
  }
  return [nonNegativeGutter(gutter), 0]
}

export function normalizeSpan(span: unknown): number | undefined {
  if (typeof span !== 'number' || !Number.isFinite(span)) return undefined
  return Math.min(LAYOUT_GRID_COLUMNS, Math.max(0, span))
}

export function normalizeOffset(offset: unknown): number {
  if (typeof offset !== 'number' || !Number.isFinite(offset)) return 0
  return Math.min(LAYOUT_GRID_COLUMNS, Math.max(0, offset))
}
