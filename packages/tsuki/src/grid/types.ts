import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { GridThemeTokens } from '../theme/types'

export type GridDirection = 'vertical' | 'horizontal'
export type GridSlot = 'root'
export type GridClassNames = ClassNames<GridSlot>

export interface GridStyles {
  root?: StyleProp<ViewStyle>
}

export interface GridProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  columnNum?: number
  gutter?: number
  square?: boolean
  bordered?: boolean
  center?: boolean
  direction?: GridDirection
  className?: string
  classNames?: GridClassNames
  style?: StyleProp<ViewStyle>
  styles?: GridStyles
}

export type GridItemSlot = 'root' | 'content' | 'icon' | 'text' | 'badge'
export type GridItemClassNames = ClassNames<GridItemSlot>

export interface GridItemStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
  badge?: StyleProp<ViewStyle>
}

export interface GridItemProps extends Omit<PressableProps, 'children' | 'style' | 'className'> {
  icon?: ReactNode
  text?: ReactNode
  badge?: number | string | boolean
  badgeMax?: number
  disabled?: boolean
  children?: ReactNode
  className?: string
  classNames?: GridItemClassNames
  style?: StyleProp<ViewStyle>
  styles?: GridItemStyles
}
