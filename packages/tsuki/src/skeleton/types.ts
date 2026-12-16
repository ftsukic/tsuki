import type { ReactNode } from 'react'
import type { DimensionValue, StyleProp, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { SkeletonThemeTokens } from '../theme/types'

export type SkeletonAvatarShape = 'round' | 'square'
export type SkeletonSlot = 'root' | 'avatar' | 'content' | 'title' | 'paragraph' | 'row'
export type SkeletonClassNames = ClassNames<SkeletonSlot>

export interface SkeletonStyles {
  root?: StyleProp<ViewStyle>
  avatar?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  title?: StyleProp<ViewStyle>
  paragraph?: StyleProp<ViewStyle>
  row?: StyleProp<ViewStyle>
}

export interface SkeletonProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  loading?: boolean
  avatar?: boolean
  avatarSize?: number
  avatarShape?: SkeletonAvatarShape
  title?: boolean
  titleWidth?: DimensionValue
  row?: number
  rowWidth?: DimensionValue | readonly DimensionValue[]
  round?: boolean
  animate?: boolean
  children?: ReactNode
  className?: string
  classNames?: SkeletonClassNames
  style?: StyleProp<ViewStyle>
  styles?: SkeletonStyles
}
