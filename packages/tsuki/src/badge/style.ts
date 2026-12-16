import type { ViewStyle } from 'react-native'
import type { BadgeOffset } from './types'

export const BADGE_ROOT_CLASS_NAME = 'relative self-start'
export const BADGE_INDICATOR_CLASS_NAME =
  'z-10 flex-row items-center justify-center rounded-full bg-tsuki-danger px-1 h-4 min-w-4'
export const BADGE_DOT_CLASS_NAME = 'h-2 w-2 min-w-0 p-0'
export const BADGE_BORDER_CLASS_NAME = 'border border-tsuki-background'
export const BADGE_CONTENT_CLASS_NAME =
  'text-tsuki-badge-font-size font-medium text-tsuki-primary-foreground leading-4 text-center'

export function getBadgeIndicatorPositionStyle(
  hasChildren: boolean,
  layout: { width: number; height: number } | undefined,
  offset: BadgeOffset | undefined,
): ViewStyle {
  if (!hasChildren) return { alignSelf: 'flex-start' }

  const [offsetX = 0, offsetY = 0] = offset ?? []
  const width = layout?.width ?? 20
  const height = layout?.height ?? 20

  return {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ translateX: width / 2 + offsetX }, { translateY: -height / 2 + offsetY }],
  }
}
