import type { ButtonVariant } from '../button/types'

export type SelectionButtonLayout = 'intrinsic' | 'equal'

export function normalizeSelectionButtonColumns(columns?: number): number {
  if (typeof columns !== 'number' || !Number.isFinite(columns)) return 5
  return Math.max(1, Math.floor(columns))
}

export function chunkSelectionItems<T>(items: readonly T[], columns: number): T[][] {
  const safeColumns = normalizeSelectionButtonColumns(columns)
  const rows: T[][] = []

  for (let index = 0; index < items.length; index += safeColumns) {
    rows.push(items.slice(index, index + safeColumns))
  }

  return rows
}

export function resolveSelectionButtonClasses(
  buttonVariant: ButtonVariant,
  checked: boolean,
): { root: string; label: string } {
  switch (buttonVariant) {
    case 'outlined':
      return {
        root: checked
          ? 'border border-tsuki-primary bg-tsuki-surface'
          : 'border border-tsuki-border bg-tsuki-surface',
        label: checked ? 'text-tsuki-primary font-semibold' : 'text-tsuki-foreground font-medium',
      }
    case 'ghost':
      return {
        root: checked ? 'bg-tsuki-surface' : 'bg-transparent',
        label: checked ? 'text-tsuki-primary font-semibold' : 'text-tsuki-foreground font-medium',
      }
    case 'link':
      return {
        root: 'bg-transparent px-1',
        label: checked ? 'text-tsuki-primary font-semibold' : 'text-tsuki-muted font-medium',
      }
    case 'solid':
    default:
      return {
        root: checked
          ? 'border border-tsuki-primary bg-tsuki-primary'
          : 'border border-tsuki-border bg-tsuki-surface',
        label: checked
          ? 'text-tsuki-primary-foreground font-semibold'
          : 'text-tsuki-foreground font-medium',
      }
  }
}
