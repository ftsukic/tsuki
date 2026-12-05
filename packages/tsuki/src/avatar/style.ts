import type { AvatarShape, AvatarSize } from './types'
import type { AvatarThemeTokens } from '../theme/types'

export function resolveAvatarSize(size: AvatarSize, tokens: AvatarThemeTokens): number {
  if (typeof size === 'number') return Number.isFinite(size) && size > 0 ? size : tokens.sizeMedium
  switch (size) {
    case 'ultraSmall':
      return tokens.sizeUltraSmall
    case 'small':
      return tokens.sizeSmall
    case 'large':
      return tokens.sizeLarge
    case 'huge':
      return tokens.sizeHuge
    case 'medium':
    default:
      return tokens.sizeMedium
  }
}

export function resolveAvatarRadius(
  shape: AvatarShape,
  size: number,
  borderRadius: number,
): number {
  return shape === 'circle' ? size / 2 : borderRadius
}
