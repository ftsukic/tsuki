import { cva, type VariantProps } from 'class-variance-authority'
import type { ViewStyle } from 'react-native'
import type { ResolvedTheme } from '../theme/types'
import type { TagTone, TagVariant } from './types'

export const tagVariants = cva('flex-row self-start items-center border', {
  variants: {
    size: {
      small: 'min-h-5 gap-1 rounded px-1.5 py-0',
      medium: 'min-h-6 gap-1 rounded-md px-2 py-0',
      large: 'min-h-7 gap-1.5 rounded-md px-2.5 py-0',
    },
    shape: {
      square: 'rounded-none',
      round: 'rounded-full',
      fillet: 'rounded-md',
    },
  },
  defaultVariants: { size: 'medium', shape: 'fillet' },
})

export type TagVariantProps = VariantProps<typeof tagVariants>

function getToneColor(theme: ResolvedTheme, tone: TagTone): string {
  switch (tone) {
    case 'primary':
      return theme.semantic.colorPrimary
    case 'success':
      return theme.semantic.colorSuccess
    case 'warning':
      return theme.semantic.colorWarning
    case 'danger':
      return theme.semantic.colorDanger
    case 'neutral':
      return theme.semantic.colorMuted
  }
}

function withAlpha(color: string, alpha: number): string {
  const normalized = color.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (!normalized) return color

  const hex =
    normalized.length === 3 ? [...normalized].map((part) => part + part).join('') : normalized
  const channels = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16))
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`
}

export function getTagToneStyle(
  theme: ResolvedTheme,
  variant: TagVariant,
  tone: TagTone,
  disabled: boolean,
): ViewStyle {
  const color = getToneColor(theme, tone)

  if (variant === 'solid') {
    return {
      backgroundColor: color,
      borderColor: color,
      opacity: disabled ? 0.4 : 1,
    }
  }

  if (variant === 'soft') {
    return {
      backgroundColor: withAlpha(color, theme.scheme === 'dark' ? 0.18 : 0.1),
      borderColor: 'transparent',
      opacity: disabled ? 0.4 : 1,
    }
  }

  return {
    backgroundColor: 'transparent',
    borderColor: color,
    opacity: disabled ? 0.4 : 1,
  }
}

export function getTagTextColor(theme: ResolvedTheme, variant: TagVariant, tone: TagTone): string {
  const color = getToneColor(theme, tone)
  if (variant !== 'solid') return color
  if (tone === 'primary') return theme.semantic.colorPrimaryForeground
  if (tone === 'neutral') return theme.semantic.colorBackground
  if (tone === 'warning') return theme.semantic.colorPrimaryForeground
  return theme.semantic.colorPrimaryForeground
}
