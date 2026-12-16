import type { TabsType } from './types'

export function getTabsRootClassName(): string {
  return 'w-full'
}

export function getTabsListClassName(type: TabsType): string {
  if (type === 'card') {
    return 'relative flex-row items-stretch rounded-md border border-tsuki-border bg-tsuki-fill p-1'
  }

  if (type === 'capsule') {
    return 'relative flex-row items-stretch rounded-full bg-tsuki-fill p-1'
  }

  return 'relative flex-row items-stretch border-b border-tsuki-border'
}

export function getTabClassName(
  type: TabsType,
  active: boolean,
  disabled: boolean,
  scrollable: boolean,
): string {
  const widthClassName = scrollable ? 'flex-none' : 'flex-1'
  const shapeClassName = type === 'line' ? '' : type === 'card' ? 'rounded-sm' : 'rounded-full'
  const activeClassName = active && type !== 'line' ? 'bg-tsuki-surface-elevated' : ''
  const disabledClassName = disabled ? 'opacity-40' : ''

  return [
    'min-w-0 flex-row items-center justify-center gap-1.5 px-4 py-3',
    widthClassName,
    shapeClassName,
    activeClassName,
    disabledClassName,
  ]
    .filter(Boolean)
    .join(' ')
}

export function getTabLabelClassName(type: TabsType, active: boolean, disabled: boolean): string {
  const colorClassName = disabled
    ? 'text-tsuki-muted'
    : active && type === 'line'
      ? 'text-tsuki-primary'
      : active
        ? 'font-semibold text-tsuki-foreground'
        : 'text-tsuki-muted'

  return [
    'text-tsuki-tabs-font-size',
    active && !disabled && type === 'line' ? 'font-semibold' : '',
    colorClassName,
  ]
    .filter(Boolean)
    .join(' ')
}

export function getTabsIndicatorClassName(): string {
  return 'absolute bottom-0 left-0 h-0.5 bg-tsuki-primary'
}
