import type { SegmentedSize } from './types'

export const SEGMENTED_ROOT_INSET = 2

const SIZE_CLASSES: Record<SegmentedSize, { option: string; label: string }> = {
  small: { option: 'h-[28px] px-2', label: 'text-tsuki-segmented-small-font-size' },
  medium: { option: 'h-[34px] px-3', label: 'text-tsuki-segmented-font-size' },
  large: { option: 'h-10 px-4', label: 'text-tsuki-segmented-large-font-size' },
}

export function getSegmentedSizeClasses(size: SegmentedSize): {
  option: string
  label: string
} {
  return SIZE_CLASSES[size]
}

export const segmentedRootClassName =
  'relative flex-row self-start overflow-hidden rounded-lg bg-tsuki-fill p-0.5'

export const segmentedIndicatorClassName =
  'absolute bottom-0.5 left-0 top-0.5 rounded-md bg-tsuki-surface-elevated'

export const segmentedOptionClassName =
  'z-10 flex-row items-center justify-center rounded text-tsuki-foreground'

export const segmentedSelectedOptionClassName = 'font-semibold text-tsuki-foreground'

export const segmentedDisabledOptionClassName = 'opacity-50 text-tsuki-muted'

export const segmentedIconClassName = 'mr-1'

export const segmentedLabelClassName = 'text-center'
